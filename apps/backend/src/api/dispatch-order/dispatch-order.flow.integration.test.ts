/**
 * End-to-end tests of the dispatch-order inventory flow against a REAL Postgres.
 *
 * Safety: this must only ever run against a disposable database. It refuses to start
 * unless DATABASE_URL points to localhost:55432 (the throwaway docker container).
 * PDF generation, S3 and every email sender are replaced by in-memory fakes, and the
 * outbox queue (Redis) is stubbed: nothing leaves this machine. Every email the flow
 * tries to send is recorded and checked against ALLOWED_EMAIL.
 *
 * Run (from apps/backend):
 *   DATABASE_URL=postgresql://test:test@localhost:55432/invoice_test NODE_ENV=development \
 *   RESEND_API_KEY= node --import tsx --experimental-test-module-mocks \
 *   --test src/api/dispatch-order/dispatch-order.flow.integration.test.ts
 */
import assert from "node:assert/strict";
import { after, before, describe, it, mock } from "node:test";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";

const dbUrl = process.env.DATABASE_URL ?? "";
if (!dbUrl.includes("localhost:55432")) {
  throw new Error(
    `Refusing to run: DATABASE_URL must point to the disposable test DB (localhost:55432).`,
  );
}
// Belt and braces: no real email provider / bucket even if a fake is missed.
process.env.RESEND_API_KEY = "";
process.env.AWS_S3_BUCKET_NAME = "test-bucket-must-not-be-used";

const ALLOWED_EMAIL = "adstrategicbusiness@gmail.com";

// ---------- fakes (registered BEFORE importing the service) ----------
type SentEmail = { fn: string; to: string[] };
const sentEmails: SentEmail[] = [];
const s3Writes: string[] = [];
const queued: unknown[] = [];

const okBatch = (emails: string[]) => ({
  success: emails,
  permanentFailures: [],
  transientFailures: [],
});

const realEmail = await import("../../utils/email.service.js");
const emailFakes: Record<string, unknown> = {};
for (const [name, value] of Object.entries(realEmail)) {
  emailFakes[name] =
    typeof value === "function" && name.startsWith("send")
      ? async (emails: unknown) => {
          const to = Array.isArray(emails) ? (emails as string[]) : [String(emails)];
          sentEmails.push({ fn: name, to });
          return okBatch(to);
        }
      : value;
}
mock.module("../../utils/email.service.js", { namedExports: emailFakes });

const realDocs = await import("../documents/documents.service.js");
mock.module("../documents/documents.service.js", {
  namedExports: {
    ...realDocs,
    uploadDocument: async (files: unknown[]) => {
      s3Writes.push(`uploadDocument x${(files as unknown[]).length}`);
      return [];
    },
    putDispatchOrderEmittedAutoPdfBufferToS3: async () => {
      const key = `fake/${randomUUID()}.pdf`;
      s3Writes.push(key);
      return {
        s3Key: key,
        systemFileName: "fake.pdf",
        DOCOriginalFileName: "fake.pdf",
        DOCFileSize: 8,
        DOCMimeType: "application/pdf",
      };
    },
    deleteS3ObjectsBestEffort: async () => {},
  },
});

mock.module("./pdf/dispatch-order-pdf.service.js", {
  namedExports: {
    generateDispatchOrderDocument: async () => ({
      pdfBuffer: Buffer.from("%PDF-fake"),
      pickList: {},
    }),
    generateDispatchOrderPDF: async () => Buffer.from("%PDF-fake"),
    buildDispatchOrderPdfPayload: async () => ({}),
  },
});

mock.module("../../queue/queues.js", {
  namedExports: {
    outboxProcessQueue: { add: async (...args: unknown[]) => queued.push(args) },
    emailStatementQueue: { add: async () => {} },
    authEmailQueue: { add: async () => {} },
  },
});

const service = await import("./dispatch-order.service.js");
const { prisma } = await import("../../core/db.js");
const { crearMovimientoConTx } = await import("../movkar/movkar.service.js");

// ---------- fixtures ----------
const MES = new Date().getMonth() + 1;
const ANO = new Date().getFullYear() % 100;
const PERIODO = { mes: MES, ano: ANO };
const USER = "tester";
const ctx = {
  org: "",
  ciudadId: 0,
  almacenId: 0,
  clienteId: 0,
  vendedorId: 0,
  adjTypeId: 0,
  seq: 0,
};

async function seed() {
  const org = await prisma.organization.create({
    data: {
      id: randomUUID(),
      name: "Test Org",
      slug: `test-${randomUUID().slice(0, 8)}`,
      createdAt: new Date(),
    },
  });
  ctx.org = org.id;
  const pais = await prisma.pais.create({ data: { nombre: "USA", codigo: "US" } });
  const estado = await prisma.estado.create({ data: { paisId: pais.id, nombre: "FL" } });
  const ciudad = await prisma.ciudad.create({ data: { estadoId: estado.id, nombre: "Miami" } });
  ctx.ciudadId = ciudad.id;
  const almacen = await prisma.almacen.create({
    data: {
      ALOrganizationId: org.id,
      ALCiudadId: ciudad.id,
      ALNombre: "Main",
      ALResponsable: "Boss",
      ALDireccion: "1 Warehouse Way",
      ALTelefono: "1",
      ALOrgSecuencia: 1,
      usuario: USER,
    },
  });
  ctx.almacenId = almacen.ALId;
  const grupo = await prisma.invgrupos.create({
    data: { GOrganizationId: org.id, GNro: 1, GDescripcion: "G", GOrgSecuencia: 1, usuario: USER },
  });
  const um = await prisma.unidadMedida.create({
    data: { UMOrganizationId: org.id, UMNombre: "BOX", UMDescripcion: "Box", UMOrgSecuencia: 1, usuario: USER },
  });
  (ctx as any).grupoId = grupo.GId;
  (ctx as any).umId = um.UMId;
  (ctx as any).paisId = pais.id;

  const cliente = await prisma.cltemae.create({
    data: {
      CCiudadId: ciudad.id,
      COrganizationId: org.id,
      CNitCedula: "1",
      CRazonSocial: "Test Client",
      CNombreCliente: "Test Client",
      CDireccion: "2 Client St",
      CTelefono1: "1",
      CCorreo1: ALLOWED_EMAIL,
      CDiasParaVencerFactura: 30,
      CRecordatorioPostVencido: 0,
      CFechaIngreso: new Date(),
      COrgSecuencia: 1,
      usuario: USER,
    },
  });
  ctx.clienteId = cliente.CId;
  const vendedor = await prisma.vendedor.create({
    data: {
      VOrganizationId: org.id,
      VNombre: "Seller",
      VCorreo: ALLOWED_EMAIL,
      VTelefono: "1",
      VNitCedula: "1",
      VOrgSecuencia: 1,
      usuario: USER,
    },
  });
  ctx.vendedorId = vendedor.VId;

  const types = [
    { TProposito: "DISPATCH_ORDER", TTipo: 2, TClase: 1, TDescripcion: "Dispatch", TCliente: true },
    { TProposito: "DISPATCH_ORDER_DEVOLUCION", TTipo: 1, TClase: 2, TDescripcion: "Dispatch return" },
    { TProposito: "DISPATCH_ORDER_ANULACION", TTipo: 1, TClase: 3, TDescripcion: "Dispatch void" },
    { TProposito: null, TTipo: 1, TClase: 4, TDescripcion: "Adjustment in", TAjusteInventario: true, TRecalcular: true },
    { TProposito: null, TTipo: 2, TClase: 5, TDescripcion: "Adjustment out", TAjusteInventario: true },
  ];
  let i = 0;
  for (const t of types) {
    i++;
    const row = await prisma.tmovkar.create({
      data: {
        TOrganizationId: org.id,
        TProposito: t.TProposito as any,
        TTipo: t.TTipo,
        TClase: t.TClase,
        TDescripcion: t.TDescripcion,
        TAbreviatura: `T${i}`,
        TValor: 1,
        TCliente: t.TCliente ?? false,
        TAjusteInventario: t.TAjusteInventario ?? false,
        TRecalcular: t.TRecalcular ?? false,
        TOrgSecuencia: i,
        usuario: USER,
      },
    });
    if (t.TDescripcion === "Adjustment in") ctx.adjTypeId = row.TId;
    if (t.TDescripcion === "Adjustment out") (ctx as any).adjOutTypeId = row.TId;
  }
}

let productSeq = 0;
/** Creates a product with the given lots of stock (each lot: its own document number). */
async function makeProduct(lots: Array<{ qty: number; cost?: number }>) {
  productSeq++;
  const product = await prisma.invcaruni.create({
    data: {
      CKGrupoId: (ctx as any).grupoId,
      CKOrganizationId: ctx.org,
      CKUnidadMedidaId: (ctx as any).umId,
      CKCodigo: productSeq,
      CKDescripcion: `Product ${productSeq}`,
      CKOrigenId: (ctx as any).paisId,
      CKPrecioPublico: 10,
      CKPrecioVenta1: 10,
      CKPrecioVenta2: 10,
      CKPorcenMargen: 0,
      CKOrgSecuencia: productSeq,
      usuario: USER,
    },
  });
  const created: Array<{ lote: string; doc: string }> = [];
  let n = 0;
  for (const lot of lots) {
    n++;
    const lote = `L${productSeq}-${n}`;
    const doc = `DOC${productSeq}-${n}`;
    await prisma.$transaction((tx) =>
      crearMovimientoConTx(
        tx,
        {
          MVTipoMovimientoId: ctx.adjTypeId,
          MVCantidad: lot.qty,
          MVClienteId: null,
          MVProveedorId: null,
          MVNroDocumento: doc,
          MVFecha: new Date(),
          MVCostoPrecio: lot.cost ?? 4,
          MVCostoSalida: 0,
          MVDescuento: 0,
          MVImpuesto: 0,
          MVEsCostoTemporalCero: false,
          MVLote: lote,
          invcaruniId: product.CKId,
          almacenId: ctx.almacenId,
          organizationId: ctx.org,
          ciudadId: ctx.ciudadId,
          mes: MES,
          ano: ANO,
        } as any,
        USER,
        false,
      ),
    );
    created.push({ lote, doc });
  }
  return { id: product.CKId, lots: created };
}

async function newOrder() {
  const order = await service.createDispatchOrderHeader(
    {
      DOGClienteId: ctx.clienteId,
      DOGVendedorId: ctx.vendedorId,
      DOGTipo: 1,
      DOGZona: 0,
      DOGFechaCreado: new Date(),
      DOGTelefono1: "1",
      DOGCorreo1: ALLOWED_EMAIL,
      DOGDireccionEntrega: "2 Client St",
      DOGCiudadId: ctx.ciudadId,
    } as any,
    ctx.org,
    USER,
  );
  return order.DOGOrgSecuencia;
}

const addItem = (
  seq: number,
  productId: number,
  lot: { lote: string; doc: string },
  qty: number,
  price = 10,
) =>
  service.addDispatchOrderItem(
    seq,
    {
      DOUInvcaruniId: productId,
      DOUCantidad: qty,
      DOUVrUnitario: price,
      DOUDescuento: 0,
      DOUTieneImpuesto: false,
      DOULote: lot.lote,
      DOUNroDocumento: lot.doc,
    },
    "MANUAL",
    ctx.org,
    USER,
    PERIODO,
  );

const emit = (seq: number) =>
  service.emitInvoice(seq, ctx.org, {} as any, MES, ANO, [ALLOWED_EMAIL]);
const dispatch = (seq: number) =>
  service.dispatchOrder(seq, [], ctx.org, USER, MES, ANO);
const reemit = (seq: number, emails?: string[]) =>
  service.regenerateEmittedDispatchOrderPdf(seq, ctx.org, USER, PERIODO, emails);
const updateItem = (seq: number, itemId: number, data: Record<string, unknown>) =>
  service.updateDispatchOrderItem(seq, itemId, data as any, ctx.org, USER, PERIODO);
const deleteItem = (seq: number, itemId: number) =>
  service.deleteDispatchOrderItem(seq, itemId, ctx.org, USER, PERIODO);

/** Manual exit (inventory adjustment) from one lot, like the Kardex screen does. */
const manualExit = (p: { id: number; lots: Array<{ lote: string; doc: string }> }, qty: number, lotIdx = 0) =>
  prisma.$transaction((tx) =>
    crearMovimientoConTx(
      tx,
      {
        MVTipoMovimientoId: (ctx as any).adjOutTypeId,
        MVCantidad: qty,
        MVClienteId: null,
        MVProveedorId: null,
        MVNroDocumento: `ADJ-${randomUUID().slice(0, 6)}`,
        MVFecha: new Date(),
        MVCostoPrecio: 0,
        MVCostoSalida: 0,
        MVDescuento: 0,
        MVImpuesto: 0,
        MVEsCostoTemporalCero: false,
        modoSalida: "manual",
        lotesManual: [{ lote: p.lots[lotIdx]!.lote, nroDocumento: p.lots[lotIdx]!.doc, cantidad: qty }],
        invcaruniId: p.id,
        almacenId: ctx.almacenId,
        organizationId: ctx.org,
        ciudadId: ctx.ciudadId,
        mes: MES,
        ano: ANO,
      } as any,
      USER,
      false,
    ),
  );
/** Automatic (FIFO) exit, no lot chosen. */
const fifoExit = (productId: number, qty: number) =>
  prisma.$transaction((tx) =>
    crearMovimientoConTx(
      tx,
      {
        MVTipoMovimientoId: (ctx as any).adjOutTypeId,
        MVCantidad: qty,
        MVClienteId: null,
        MVProveedorId: null,
        MVNroDocumento: `FIFO-${randomUUID().slice(0, 6)}`,
        MVFecha: new Date(),
        MVCostoPrecio: 0,
        MVCostoSalida: 0,
        MVDescuento: 0,
        MVImpuesto: 0,
        MVEsCostoTemporalCero: false,
        invcaruniId: productId,
        almacenId: ctx.almacenId,
        organizationId: ctx.org,
        ciudadId: ctx.ciudadId,
        mes: MES,
        ano: ANO,
      } as any,
      USER,
      false,
    ),
  );

async function getOrder(seq: number) {
  return prisma.dispatchOrderG.findUniqueOrThrow({
    where: { DOGOrganizationId_DOGOrgSecuencia: { DOGOrganizationId: ctx.org, DOGOrgSecuencia: seq } },
    include: { dispatchOrderU: { orderBy: { DOUId: "asc" } } },
  });
}
async function stock(productId: number, lote: string) {
  const kl = await prisma.kardexLote.findFirstOrThrow({
    where: { KLOrganizationId: ctx.org, KLInvcaruniId: productId, KLLote: lote },
  });
  return Number(kl.KLExistenciaFin);
}
async function reservations(seq: number) {
  const o = await getOrder(seq);
  return prisma.inventoryReservation.findMany({
    where: { dispatchOrderU: { DOUDispatchOrderGId: o.DOGId } },
    orderBy: { IRId: "asc" },
  });
}
const active = async (seq: number) =>
  (await reservations(seq)).filter((r) => r.IREstado === "ACTIVE");
async function exitMovements(seq: number) {
  const o = await getOrder(seq);
  const type = await prisma.tmovkar.findFirstOrThrow({
    where: { TOrganizationId: ctx.org, TProposito: "DISPATCH_ORDER" },
  });
  return prisma.movkar.findMany({
    where: { MVOrganizationId: ctx.org, MVNroDocumento: String(o.DOGNro), MVTipoMovimientoId: type.TId },
  });
}
async function allMovements(seq: number) {
  const o = await getOrder(seq);
  return prisma.movkar.findMany({
    where: { MVOrganizationId: ctx.org, MVNroDocumento: String(o.DOGNro) },
  });
}
async function rejects(p: Promise<unknown>, re: RegExp) {
  await assert.rejects(p, (err: Error) => {
    assert.match(err.message, re);
    return true;
  });
}
async function emittedOrderWith(qty: number, lotStock = 10) {
  const p = await makeProduct([{ qty: lotStock }]);
  const seq = await newOrder();
  await addItem(seq, p.id, p.lots[0]!, qty);
  await emit(seq);
  const item = (await getOrder(seq)).dispatchOrderU[0]!;
  return { p, seq, item };
}

before(async () => {
  await seed();
});
after(async () => {
  await prisma.$disconnect();
});

// =====================================================================
describe("Common flow", () => {
  it("C1 emit: no inventory movement, every item reserved, signature saved, outbox queued", async () => {
    const p = await makeProduct([{ qty: 10 }, { qty: 5 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 4);
    await addItem(seq, p.id, p.lots[1]!, 2);
    const queuedBefore = queued.length;
    await emit(seq);

    const o = await getOrder(seq);
    assert.equal(o.DOGEstado, "EMITTED");
    assert.ok(o.DOGEmittedItemsSignature);
    assert.equal(o.DOGEmittedPdfNeedsWarehouseRefresh, false);
    assert.equal((await exitMovements(seq)).length, 0, "no exit movement on emit");
    assert.equal(await stock(p.id, p.lots[0]!.lote), 10, "kardex untouched");
    const act = await active(seq);
    assert.equal(act.length, 2);
    assert.deepEqual(act.map((r) => r.IRCantidadReservada).sort(), [2, 4]);
    assert.ok(o.dispatchOrderU.every((i) => i.DOUReservado));
    assert.equal(queued.length, queuedBefore + 1, "outbox job enqueued");
    const event = await prisma.outboxEvent.findFirst({
      where: { aggregateId: o.DOGId, eventType: "DISPATCH_ORDER_EMITTED" },
    });
    assert.deepEqual((event?.payload as any).emails, [ALLOWED_EMAIL]);
  });

  it("C2 dispatch: creates exits, lowers kardex, stores cost, consumes reservations", async () => {
    const { p, seq } = await emittedOrderWith(4);
    await dispatch(seq);
    const o = await getOrder(seq);
    assert.equal(o.DOGEstado, "DISPATCHED");
    assert.ok(o.DOGFechaDespacho);
    const exits = await exitMovements(seq);
    assert.equal(exits.length, 1);
    assert.equal(Number(exits[0]!.MVCantidad), 4);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 6);
    assert.equal(Number(o.dispatchOrderU[0]!.DOUCostoPromedio), 4, "avg cost stored");
    const rs = await reservations(seq);
    assert.ok(rs.length > 0 && rs.every((r) => r.IREstado === "CONSUMED"));
    assert.equal(o.dispatchOrderU[0]!.DOUReservado, false);
  });

  it("C3 edit emitted (more qty) -> must re-emit -> re-emit to chosen email -> dispatch new qty", async () => {
    const { p, seq, item } = await emittedOrderWith(4);
    await updateItem(seq, item.DOUId, { DOUCantidad: 7 });
    let o = await getOrder(seq);
    assert.equal(o.DOGEmittedPdfNeedsWarehouseRefresh, true);
    assert.deepEqual((await active(seq)).map((r) => r.IRCantidadReservada), [7]);
    await rejects(dispatch(seq), /Re-emit/);

    const before = sentEmails.length;
    await reemit(seq, [ALLOWED_EMAIL]);
    o = await getOrder(seq);
    assert.equal(o.DOGEmittedPdfNeedsWarehouseRefresh, false);
    const mails = sentEmails.slice(before);
    assert.ok(mails.some((m) => m.fn === "sendDispatchOrderIssuedClientEmailBatch"));
    assert.ok(mails.flatMap((m) => m.to).every((e) => e === ALLOWED_EMAIL));

    await dispatch(seq);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 3, "10 - 7");
  });

  it("C4 less qty frees stock for other orders immediately", async () => {
    const { p, seq, item } = await emittedOrderWith(9);
    const other = await newOrder();
    await rejects(addItem(other, p.id, p.lots[0]!, 5), /Insufficient stock/);
    await updateItem(seq, item.DOUId, { DOUCantidad: 4 });
    await addItem(other, p.id, p.lots[0]!, 6); // 10 - 4 = 6 available
    await emit(other);
    assert.equal((await active(other))[0]!.IRCantidadReservada, 6);
  });

  it("C5 change and revert (5->6->5) is not a change; re-emit rejected; dispatch allowed", async () => {
    const { seq, item } = await emittedOrderWith(5);
    await updateItem(seq, item.DOUId, { DOUCantidad: 6 });
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, true);
    await updateItem(seq, item.DOUId, { DOUCantidad: 5 });
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, false);
    await rejects(reemit(seq, [ALLOWED_EMAIL]), /no changes/i);
    await dispatch(seq);
    assert.equal((await getOrder(seq)).DOGEstado, "DISPATCHED");
  });

  it("C6 add a new lot and delete a line on an emitted order", async () => {
    const p = await makeProduct([{ qty: 10 }, { qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 3);
    await emit(seq);
    await addItem(seq, p.id, p.lots[1]!, 2);
    let act = await active(seq);
    assert.equal(act.length, 2);
    const o = await getOrder(seq);
    assert.equal(o.DOGEmittedPdfNeedsWarehouseRefresh, true);
    const added = o.dispatchOrderU.find((i) => i.DOULote === p.lots[1]!.lote)!;
    await deleteItem(seq, added.DOUId);
    act = await active(seq);
    assert.equal(act.length, 1);
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, false, "back to emitted content");
  });

  it("C7 void EMITTED: releases reservations, no movements, totals 0", async () => {
    const { p, seq } = await emittedOrderWith(4);
    await service.anularDispatchOrder(seq, ctx.org, USER, "test", MES, ANO);
    const o = await getOrder(seq);
    assert.equal(o.DOGEstado, "VOIDED");
    assert.equal(Number(o.DOGValorTotalNeto), 0);
    assert.equal((await allMovements(seq)).length, 0);
    assert.equal((await active(seq)).length, 0);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 10);
    const other = await newOrder();
    await addItem(other, p.id, p.lots[0]!, 10); // all stock free again
  });

  it("C8 void DISPATCHED: entry movements restore stock", async () => {
    const { p, seq } = await emittedOrderWith(4);
    await dispatch(seq);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 6);
    await service.anularDispatchOrder(seq, ctx.org, USER, "test", MES, ANO);
    assert.equal((await getOrder(seq)).DOGEstado, "VOIDED");
    assert.equal(await stock(p.id, p.lots[0]!.lote), 10);
  });

  it("C9 returns: allowed on DISPATCHED, rejected on EMITTED", async () => {
    const { p, seq, item } = await emittedOrderWith(4);
    await rejects(
      service.crearDevoluciones(seq, [{ DOUId: item.DOUId, DOUCantidad: 1 }], ctx.org, USER, MES, ANO),
      /only be created for DISPATCHED/,
    );
    await rejects(service.obtenerItemsDisponiblesParaDevolucion(seq, ctx.org), /DISPATCHED/);
    await dispatch(seq);
    await service.crearDevoluciones(seq, [{ DOUId: item.DOUId, DOUCantidad: 1 }], ctx.org, USER, MES, ANO);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 7);
  });
});

// =====================================================================
describe("Manual pallets", () => {
  it("P1 save -> must re-emit -> re-emit -> clear goes back to empty", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 5);
    await emit(seq);
    const itemId = (await getOrder(seq)).dispatchOrderU[0]!.DOUId;
    const pallets = async () => {
      const value = (await getOrder(seq)).dispatchOrderU[0]!.DOUPallets;
      return value === null ? null : Number(value);
    };
    assert.equal(await pallets(), null);

    await updateItem(seq, itemId, { DOUPallets: 3.5 });
    assert.equal(await pallets(), 3.5);
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, true);
    await reemit(seq, [ALLOWED_EMAIL]);

    // Saving the same value is a no-op; changing the quantity keeps the typed value.
    await updateItem(seq, itemId, { DOUPallets: 3.5 });
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, false);
    await updateItem(seq, itemId, { DOUCantidad: 6 });
    assert.equal(await pallets(), 3.5);

    await updateItem(seq, itemId, { DOUPallets: null });
    assert.equal(await pallets(), null);
  });
});

describe("Rare cases and edge conditions", () => {
  it("R1 two orders competing for the same lot", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const a = await newOrder();
    await addItem(a, p.id, p.lots[0]!, 8);
    await emit(a);
    const b = await newOrder();
    await rejects(addItem(b, p.id, p.lots[0]!, 5), /Insufficient stock/);
    await addItem(b, p.id, p.lots[0]!, 2);
    await emit(b);
    const itemA = (await getOrder(a)).dispatchOrderU[0]!;
    await rejects(updateItem(a, itemA.DOUId, { DOUCantidad: 9 }), /Insufficient/);
    assert.equal((await active(a))[0]!.IRCantidadReservada, 8, "failed edit rolled back");
  });

  it("R2 (fixed bug) two lines of the same lot on an emitted order", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 6);
    await emit(seq);
    await addItem(seq, p.id, p.lots[0]!, 4); // 6 + 4 = 10 exactly: must be accepted
    const lines = (await getOrder(seq)).dispatchOrderU;
    assert.equal(lines.length, 2);
    const second = lines[1]!;
    await rejects(updateItem(seq, second.DOUId, { DOUCantidad: 5 }), /Insufficient stock/); // 11 > 10
    await updateItem(seq, lines[0]!.DOUId, { DOUCantidad: 5 }); // 5 + 4 = 9
    await updateItem(seq, second.DOUId, { DOUCantidad: 5 }); // 5 + 5 = 10
    const act = await active(seq);
    assert.equal(act.reduce((s, r) => s + r.IRCantidadReservada, 0), 10);
    await reemit(seq, [ALLOWED_EMAIL]);
    await dispatch(seq);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 0);
  });

  it("R3 price-only change flags re-emit but keeps the same reservation", async () => {
    const { seq, item } = await emittedOrderWith(4);
    const before = await reservations(seq);
    await updateItem(seq, item.DOUId, { DOUVrUnitario: 12 });
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, true);
    const after = await reservations(seq);
    assert.deepEqual(after.map((r) => r.IRId), before.map((r) => r.IRId), "no reservation churn");
  });

  it("R4 no-op PATCH (same values, numbers as strings) writes nothing", async () => {
    const { seq, item } = await emittedOrderWith(4);
    const before = await prisma.dispatchOrderU.findUniqueOrThrow({ where: { DOUId: item.DOUId } });
    await updateItem(seq, item.DOUId, { DOUCantidad: "4", DOUVrUnitario: 10, DOUDescuento: 0 });
    const after = await prisma.dispatchOrderU.findUniqueOrThrow({ where: { DOUId: item.DOUId } });
    assert.equal(after.creadoOModificado.getTime(), before.creadoOModificado.getTime());
    assert.equal((await getOrder(seq)).DOGEmittedPdfNeedsWarehouseRefresh, false);
    assert.equal((await reservations(seq)).length, 1);
  });

  it("R5 cannot delete the last item of an emitted order", async () => {
    const { seq, item } = await emittedOrderWith(4);
    await rejects(deleteItem(seq, item.DOUId), /at least one item/);
  });

  it("R6 header cannot be edited once emitted", async () => {
    const { seq } = await emittedOrderWith(4);
    await rejects(
      service.updateDispatchOrder(seq, { DOGDireccionEntrega: "new" } as any, ctx.org),
      /Can only update DRAFT/,
    );
  });

  it("R7 emit fails atomically when stock is not available any more", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const a = await newOrder();
    await addItem(a, p.id, p.lots[0]!, 6); // DRAFT, not reserved
    const b = await newOrder();
    await addItem(b, p.id, p.lots[0]!, 6);
    await emit(b); // reserves 6
    await rejects(emit(a), /Insufficient stock/);
    const o = await getOrder(a);
    assert.equal(o.DOGEstado, "DRAFT");
    assert.equal(o.DOGEmittedItemsSignature, null);
    assert.equal((await active(a)).length, 0);
  });

  it("R8 a manual exit cannot take reserved units; free units can still go out; dispatch still works", async () => {
    const { p, seq } = await emittedOrderWith(8);
    const o = await getOrder(seq);
    await rejects(manualExit(p, 5), new RegExp(`only 2 of 10 units are free; 8 are reserved by dispatch order\\(s\\) #${o.DOGNro}`));
    assert.equal(await stock(p.id, p.lots[0]!.lote), 10, "rejected exit changed nothing");
    await manualExit(p, 2); // the 2 free units
    assert.equal(await stock(p.id, p.lots[0]!.lote), 8);
    await rejects(manualExit(p, 1), /only 0 of 8 units are free/);
    await dispatch(seq);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 0);
  });

  it("R9 an order cannot be dispatched twice", async () => {
    const { seq } = await emittedOrderWith(2);
    await dispatch(seq);
    await rejects(dispatch(seq), /Order must be EMITTED/);
  });

  it("R10 expiry job releases DRAFT reservations older than 24h but never EMITTED ones", async () => {
    const p = await makeProduct([{ qty: 10 }, { qty: 10 }]);
    const draft = await newOrder();
    await addItem(draft, p.id, p.lots[0]!, 2);
    const draftItem = (await getOrder(draft)).dispatchOrderU[0]!;
    await updateItem(draft, draftItem.DOUId, { DOUReservar: true });
    assert.equal((await active(draft)).length, 1);
    const { seq: emitted } = await emittedOrderWith(3);
    const old = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    await prisma.inventoryReservation.updateMany({
      where: { IROrganizationId: ctx.org, IREstado: "ACTIVE" },
      data: { IRFechaReserva: old },
    });
    const res = spawnSync(
      process.execPath,
      ["--import", "tsx", "src/scripts/release-expired-reservations.ts"],
      { env: process.env, encoding: "utf8" },
    );
    assert.equal(res.status, 0, res.stderr);
    assert.equal((await active(draft)).length, 0, "draft reservation expired");
    assert.equal((await active(emitted)).length, 1, "emitted reservation kept");
  });

  it("R11 closed period blocks dispatch (emit still works, nothing half-applied)", async () => {
    const { seq } = await emittedOrderWith(2);
    await prisma.periodoCierre.create({
      data: { organizationId: ctx.org, mes: MES, ano: ANO, cerradoPor: USER },
    });
    try {
      await rejects(dispatch(seq), /closed/i);
      assert.equal((await getOrder(seq)).DOGEstado, "EMITTED");
      assert.equal((await exitMovements(seq)).length, 0);
      assert.equal((await active(seq)).length, 1);
    } finally {
      await prisma.periodoCierre.deleteMany({ where: { organizationId: ctx.org } });
    }
  });

  it("R12 dispatch is blocked if items differ from the emitted ones even when the flag is off", async () => {
    const { seq, item } = await emittedOrderWith(4);
    await prisma.dispatchOrderU.update({ where: { DOUId: item.DOUId }, data: { DOUCantidad: 5 } });
    await rejects(dispatch(seq), /Re-emit/);
  });

  it("R13 re-emit only on EMITTED orders", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const draft = await newOrder();
    await addItem(draft, p.id, p.lots[0]!, 1);
    await rejects(reemit(draft), /EMITTED/);
    const { seq } = await emittedOrderWith(1);
    await dispatch(seq);
    await rejects(reemit(seq), /EMITTED/);
  });

  it("R14 guard against double discharge (legacy order with existing exits)", async () => {
    const { seq } = await emittedOrderWith(2);
    const o = await getOrder(seq);
    const type = await prisma.tmovkar.findFirstOrThrow({
      where: { TOrganizationId: ctx.org, TProposito: "DISPATCH_ORDER" },
    });
    const anyMov = await prisma.movkar.findFirstOrThrow({ where: { MVOrganizationId: ctx.org } });
    const { MVId, ...copy } = anyMov as any;
    await prisma.movkar.create({
      data: {
        ...copy,
        MVTipoMovimientoId: type.TId,
        MVNroDocumento: String(o.DOGNro),
        MVClienteId: o.DOGClienteId,
        MVSecuencial: 900000 + seq,
        MVOrgSecuencia: 900000 + seq,
      },
    });
    await rejects(dispatch(seq), /already exist/);
  });

  it("R15 automatic (FIFO) item added on an emitted order splits across lots and every split is reserved", async () => {
    const other = await makeProduct([{ qty: 10 }]);
    const p = await makeProduct([{ qty: 3 }, { qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, other.id, other.lots[0]!, 1);
    await emit(seq);
    await service.addDispatchOrderItem(
      seq,
      { DOUInvcaruniId: p.id, DOUCantidad: 5, DOUVrUnitario: 10, DOUDescuento: 0, DOUTieneImpuesto: false },
      "AUTOMATICO",
      ctx.org,
      USER,
      PERIODO,
    );
    const o = await getOrder(seq);
    const lines = o.dispatchOrderU.filter((i) => i.DOUInvcaruniId === p.id);
    assert.deepEqual(lines.map((i) => Number(i.DOUCantidad)).sort(), [2, 3], "3 from lot 1 + 2 from lot 2");
    const act = await active(seq);
    assert.equal(act.length, o.dispatchOrderU.length, "one reservation per line");
    assert.equal(act.reduce((s, r) => s + r.IRCantidadReservada, 0), 6);
  });

  it("R15b (fixed) automatic mode also uses the free rest of a lot the order already uses", async () => {
    const p = await makeProduct([{ qty: 3 }, { qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[1]!, 1); // lot 2: 1 used by this order, 9 free
    await service.addDispatchOrderItem(
      seq,
      { DOUInvcaruniId: p.id, DOUCantidad: 5, DOUVrUnitario: 10, DOUDescuento: 0, DOUTieneImpuesto: false },
      "AUTOMATICO",
      ctx.org,
      USER,
      PERIODO,
    );
    const lines = (await getOrder(seq)).dispatchOrderU;
    const perLot = (lote: string) =>
      lines.filter((l) => l.DOULote === lote).reduce((s, l) => s + Number(l.DOUCantidad), 0);
    assert.equal(perLot(p.lots[0]!.lote), 3, "FIFO: oldest lot first");
    assert.equal(perLot(p.lots[1]!.lote), 3, "1 existing + 2 new");
    await emit(seq);
    await dispatch(seq);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 0);
    assert.equal(await stock(p.id, p.lots[1]!.lote), 7);
  });

  it("R15c automatic mode never over-commits a lot this order already uses", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 8);
    await rejects(
      service.addDispatchOrderItem(
        seq,
        { DOUInvcaruniId: p.id, DOUCantidad: 3, DOUVrUnitario: 10, DOUDescuento: 0, DOUTieneImpuesto: false },
        "AUTOMATICO",
        ctx.org,
        USER,
        PERIODO,
      ),
      /available 2/,
    );
  });

  it("R16 a matching DRAFT reservation is kept on emit (no churn)", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 3);
    const item = (await getOrder(seq)).dispatchOrderU[0]!;
    await updateItem(seq, item.DOUId, { DOUReservar: true });
    const before = await active(seq);
    await emit(seq);
    const after = await active(seq);
    assert.deepEqual(after.map((r) => r.IRId), before.map((r) => r.IRId));
  });

  it("R17 re-emit without picked recipients falls back to the order's DOGCorreo1/2", async () => {
    const { seq, item } = await emittedOrderWith(4);
    await updateItem(seq, item.DOUId, { DOUCantidad: 3 });
    const before = sentEmails.length;
    await reemit(seq);
    const client = sentEmails.slice(before).find((m) => m.fn === "sendDispatchOrderIssuedClientEmailBatch");
    assert.deepEqual(client?.to, [ALLOWED_EMAIL]);
  });

  it("R18 dispatched order converts to an invoice using the cost fixed at dispatch", async () => {
    const { seq } = await emittedOrderWith(4);
    await dispatch(seq);
    const o = await getOrder(seq);
    const factura = await import("../factura/factura.service.js");
    const inv: any = await factura.createFactura(
      { dispatchOrderId: o.DOGId, diasParaVencimiento: 30, pago: "CREDITO" as any, emails: [ALLOWED_EMAIL] },
      USER,
    );
    const items = await prisma.facturau.findMany({ where: { FUFacturaId: inv.FGId } });
    assert.equal(items.length, 1);
    assert.equal(Number(items[0]!.FUCostoPromedio), 4);
    assert.equal((await getOrder(seq)).DOGEstado, "INVOICED");
  });
});

// =====================================================================
describe("Manual exits respect reservations", () => {
  it("M1 automatic (FIFO) manual exit skips reserved units and takes from the next lot", async () => {
    const p = await makeProduct([{ qty: 5 }, { qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 4); // reserves 4 of the oldest lot
    await emit(seq);
    await fifoExit(p.id, 6); // 1 free from lot 1 + 5 from lot 2
    assert.equal(await stock(p.id, p.lots[0]!.lote), 4, "reserved 4 untouched");
    assert.equal(await stock(p.id, p.lots[1]!.lote), 5);
    await dispatch(seq);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 0);
  });

  it("M2 FIFO exit larger than the free stock fails and names the orders holding it", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 7);
    await emit(seq);
    const o = await getOrder(seq);
    await rejects(fifoExit(p.id, 4), new RegExp(`Shortage: 1; 7 units are reserved by dispatch order\\(s\\) #${o.DOGNro}`));
    assert.equal(await stock(p.id, p.lots[0]!.lote), 10);
  });

  it("M3 several lines of one manual exit on the same lot add up", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 6);
    await emit(seq);
    const twoLines = prisma.$transaction((tx) =>
      crearMovimientoConTx(
        tx,
        {
          MVTipoMovimientoId: (ctx as any).adjOutTypeId,
          MVCantidad: 6,
          MVClienteId: null,
          MVProveedorId: null,
          MVNroDocumento: "ADJ-2L",
          MVFecha: new Date(),
          MVCostoPrecio: 0,
          MVCostoSalida: 0,
          MVDescuento: 0,
          MVImpuesto: 0,
          MVEsCostoTemporalCero: false,
          modoSalida: "manual",
          lotesManual: [
            { lote: p.lots[0]!.lote, nroDocumento: p.lots[0]!.doc, cantidad: 3 },
            { lote: p.lots[0]!.lote, nroDocumento: p.lots[0]!.doc, cantidad: 3 },
          ],
          invcaruniId: p.id,
          almacenId: ctx.almacenId,
          organizationId: ctx.org,
          ciudadId: ctx.ciudadId,
          mes: MES,
          ano: ANO,
        } as any,
        USER,
        false,
      ),
    );
    await rejects(twoLines, /only 1 of 7 units are free/);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 10);
  });

  it("M4 DRAFT orders without reservation do not hold stock (by design)", async () => {
    const p = await makeProduct([{ qty: 10 }]);
    const seq = await newOrder();
    await addItem(seq, p.id, p.lots[0]!, 8); // draft, not reserved
    await manualExit(p, 5);
    await rejects(emit(seq), /Insufficient stock/);
  });

  it("M5 voiding the emitted order frees the units for manual exits", async () => {
    const { p, seq } = await emittedOrderWith(10);
    await rejects(manualExit(p, 1), /only 0 of 10/);
    await service.anularDispatchOrder(seq, ctx.org, USER, "test", MES, ANO);
    await manualExit(p, 10);
    assert.equal(await stock(p.id, p.lots[0]!.lote), 0);
  });
});

// =====================================================================
describe("Email safety", () => {
  it("E1 every email the flow tried to send went only to the allowed test address", () => {
    const all = sentEmails.flatMap((m) => m.to);
    assert.ok(all.length > 0, "the flow attempted some emails");
    const bad = all.filter((e) => e !== ALLOWED_EMAIL);
    assert.deepEqual(bad, [], `unexpected recipients: ${bad.join(", ")}`);
  });

  it("E2 nothing was written to S3 except fakes", () => {
    assert.ok(s3Writes.every((k) => k.startsWith("fake/") || k.startsWith("uploadDocument")));
  });
});
