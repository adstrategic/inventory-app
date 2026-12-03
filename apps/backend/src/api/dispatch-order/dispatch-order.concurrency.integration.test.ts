/**
 * Concurrency probes for the dispatch-order flow (disposable DB only, same fakes as
 * dispatch-order.flow.integration.test.ts). Each test fires operations in parallel
 * on the same lot and checks that stock is never over-committed.
 */
import assert from "node:assert/strict";
import { after, describe, it, mock } from "node:test";

if (!(process.env.DATABASE_URL ?? "").includes("localhost:55432")) {
  throw new Error("Refusing to run: disposable test DB only (localhost:55432).");
}
process.env.RESEND_API_KEY = "";
process.env.AWS_S3_BUCKET_NAME = "test-bucket-must-not-be-used";

mock.module("../../queue/queues.js", {
  namedExports: { outboxProcessQueue: { add: async () => {} }, emailStatementQueue: { add: async () => {} }, authEmailQueue: { add: async () => {} } },
});

const service = await import("./dispatch-order.service.js");
const { prisma } = await import("../../core/db.js");

const MES = new Date().getMonth() + 1;
const ANO = new Date().getFullYear() % 100;
const PERIODO = { mes: MES, ano: ANO };

// Reuse the fixtures created by the flow suite (same org).
const org = await prisma.organization.findFirstOrThrow({ where: { name: "Test Org" } });
const cliente = await prisma.cltemae.findFirstOrThrow({ where: { COrganizationId: org.id } });
const vendedor = await prisma.vendedor.findFirstOrThrow({ where: { VOrganizationId: org.id } });
const adjIn = await prisma.tmovkar.findFirstOrThrow({ where: { TOrganizationId: org.id, TDescripcion: "Adjustment in" } });
const almacen = await prisma.almacen.findFirstOrThrow({ where: { ALOrganizationId: org.id } });
const anyProduct = await prisma.invcaruni.findFirstOrThrow({ where: { CKOrganizationId: org.id } });
const { crearMovimientoConTx } = await import("../movkar/movkar.service.js");

let n = 100000 + Math.floor(Math.random() * 800000);
async function productWithLot(qty: number) {
  n++;
  const p = await prisma.invcaruni.create({
    data: { ...(({ CKId, creadoOModificado, ...rest }: any) => rest)(anyProduct), CKCodigo: n, CKOrgSecuencia: n, CKDescripcion: `Conc ${n}` },
  });
  const lote = `C${n}`;
  const doc = `CDOC${n}`;
  await prisma.$transaction((tx) =>
    crearMovimientoConTx(tx, {
      MVTipoMovimientoId: adjIn.TId, MVCantidad: qty, MVClienteId: null, MVProveedorId: null,
      MVNroDocumento: doc, MVFecha: new Date(), MVCostoPrecio: 4, MVCostoSalida: 0, MVDescuento: 0,
      MVImpuesto: 0, MVEsCostoTemporalCero: false, MVLote: lote, invcaruniId: p.CKId,
      almacenId: almacen.ALId, organizationId: org.id, ciudadId: cliente.CCiudadId, mes: MES, ano: ANO,
    } as any, "tester", false),
  );
  return { id: p.CKId, lote, doc };
}
async function draftWith(p: { id: number; lote: string; doc: string }, qty: number) {
  const o = await service.createDispatchOrderHeader({
    DOGClienteId: cliente.CId, DOGVendedorId: vendedor.VId, DOGTipo: 1, DOGZona: 0, DOGFechaCreado: new Date(), DOGTelefono1: "1",
    DOGCorreo1: "adstrategicbusiness@gmail.com", DOGDireccionEntrega: "x", DOGCiudadId: cliente.CCiudadId,
  } as any, org.id, "tester");
  await service.addDispatchOrderItem(o.DOGOrgSecuencia, {
    DOUInvcaruniId: p.id, DOUCantidad: qty, DOUVrUnitario: 10, DOUDescuento: 0, DOUTieneImpuesto: false,
    DOULote: p.lote, DOUNroDocumento: p.doc,
  }, "MANUAL", org.id, "tester", PERIODO);
  return o.DOGOrgSecuencia;
}
const emit = (seq: number) => service.emitInvoice(seq, org.id, {} as any, MES, ANO, ["adstrategicbusiness@gmail.com"]);
const reservedOnLot = async (lote: string) => {
  const kl = await prisma.kardexLote.findFirstOrThrow({ where: { KLOrganizationId: org.id, KLLote: lote } });
  const rs = await prisma.inventoryReservation.findMany({ where: { IRKardexLoteId: kl.KLId, IREstado: "ACTIVE" } });
  return { onHand: Number(kl.KLExistenciaFin), reserved: rs.reduce((s, r) => s + r.IRCantidadReservada, 0) };
};

after(async () => prisma.$disconnect());

describe("Concurrency", () => {
  it("K1 two orders emitted at the same time for 8 + 8 units of a 10-unit lot", async () => {
    const p = await productWithLot(10);
    const a = await draftWith(p, 8);
    const b = await draftWith(p, 8);
    const results = await Promise.allSettled([emit(a), emit(b)]);
    const ok = results.filter((r) => r.status === "fulfilled").length;
    const { onHand, reserved } = await reservedOnLot(p.lote);
    console.log(`K1: ${ok} emits succeeded; on hand ${onHand}, reserved ${reserved}`);
    assert.ok(reserved <= onHand, `over-reserved: ${reserved} reserved of ${onHand}`);
  });

  it("K2 two different orders on the same lot (5 + 5 of 10) dispatched at the same time", async () => {
    const p = await productWithLot(10);
    const a = await draftWith(p, 5);
    const b = await draftWith(p, 5);
    await emit(a);
    await emit(b);
    const results = await Promise.allSettled([
      service.dispatchOrder(a, [], org.id, "tester", MES, ANO),
      service.dispatchOrder(b, [], org.id, "tester", MES, ANO),
    ]);
    const ok = results.filter((r) => r.status === "fulfilled").length;
    const { onHand } = await reservedOnLot(p.lote);
    console.log(`K2: ${ok} dispatches succeeded; on hand after ${onHand}`);
    assert.equal(ok, 2, results.map((r: any) => r.reason?.message).join(" | "));
    assert.equal(onHand, 0, `lost update: on hand ${onHand} after shipping 10 of 10`);
  });

  it("K5 two re-edits of the same emitted order at the same time never over-reserve", async () => {
    const p = await productWithLot(10);
    const a = await draftWith(p, 2);
    await emit(a);
    const o = await prisma.dispatchOrderG.findFirstOrThrow({ where: { DOGOrganizationId: org.id, DOGOrgSecuencia: a }, include: { dispatchOrderU: true } });
    const id = o.dispatchOrderU[0]!.DOUId;
    await Promise.allSettled([
      service.updateDispatchOrderItem(a, id, { DOUCantidad: 9 }, org.id, "tester", PERIODO),
      service.updateDispatchOrderItem(a, id, { DOUCantidad: 4 }, org.id, "tester", PERIODO),
    ]);
    const after = await prisma.dispatchOrderU.findUniqueOrThrow({ where: { DOUId: id } });
    const { onHand, reserved } = await reservedOnLot(p.lote);
    console.log(`K5: final qty ${Number(after.DOUCantidad)}, reserved ${reserved}, on hand ${onHand}`);
    assert.equal(reserved, Number(after.DOUCantidad), "reservation matches the line");
    assert.ok(reserved <= onHand);
  });

  it("K6 two orders emitted at the same time, repeated 10 times (race detector)", async () => {
    for (let i = 0; i < 10; i++) {
      const p = await productWithLot(10);
      const a = await draftWith(p, 7);
      const b = await draftWith(p, 7);
      await Promise.allSettled([emit(a), emit(b)]);
      const { onHand, reserved } = await reservedOnLot(p.lote);
      assert.ok(reserved <= onHand, `iteration ${i}: over-reserved ${reserved} of ${onHand}`);
    }
  });

  it("K7 manual exit and emit racing for the same units never over-commit", async () => {
    const { crearMovimientoConTx: mov } = await import("../movkar/movkar.service.js");
    const adjOut = await prisma.tmovkar.findFirstOrThrow({ where: { TOrganizationId: org.id, TDescripcion: "Adjustment out" } });
    for (let i = 0; i < 5; i++) {
      const p = await productWithLot(10);
      const a = await draftWith(p, 7);
      await Promise.allSettled([
        emit(a),
        prisma.$transaction((tx) =>
          mov(tx, {
            MVTipoMovimientoId: adjOut.TId, MVCantidad: 7, MVClienteId: null, MVProveedorId: null,
            MVNroDocumento: `RACE-${i}`, MVFecha: new Date(), MVCostoPrecio: 0, MVCostoSalida: 0, MVDescuento: 0,
            MVImpuesto: 0, MVEsCostoTemporalCero: false, modoSalida: "manual",
            lotesManual: [{ lote: p.lote, nroDocumento: p.doc, cantidad: 7 }],
            invcaruniId: p.id, almacenId: almacen.ALId, organizationId: org.id, ciudadId: cliente.CCiudadId, mes: MES, ano: ANO,
          } as any, "tester", false),
        ),
      ]);
      const { onHand, reserved } = await reservedOnLot(p.lote);
      assert.ok(reserved <= onHand, `iteration ${i}: reserved ${reserved} but only ${onHand} on hand`);
      assert.ok(onHand >= 0);
    }
  });

  it("K3 the same order dispatched twice at the same time", async () => {
    const p = await productWithLot(10);
    const a = await draftWith(p, 3);
    await emit(a);
    const results = await Promise.allSettled([
      service.dispatchOrder(a, [], org.id, "tester", MES, ANO),
      service.dispatchOrder(a, [], org.id, "tester", MES, ANO),
    ]);
    const ok = results.filter((r) => r.status === "fulfilled").length;
    const { onHand } = await reservedOnLot(p.lote);
    console.log(`K3: ${ok} dispatches succeeded; on hand after ${onHand}`);
    assert.equal(onHand, 7, `discharged twice: on hand ${onHand}`);
  });

  it("K4 edit item and dispatch at the same time", async () => {
    const p = await productWithLot(10);
    const a = await draftWith(p, 3);
    await emit(a);
    const o = await prisma.dispatchOrderG.findFirstOrThrow({ where: { DOGOrganizationId: org.id, DOGOrgSecuencia: a }, include: { dispatchOrderU: true } });
    const results = await Promise.allSettled([
      service.updateDispatchOrderItem(a, o.dispatchOrderU[0]!.DOUId, { DOUCantidad: 6 }, org.id, "tester", PERIODO),
      service.dispatchOrder(a, [], org.id, "tester", MES, ANO),
    ]);
    const after = await prisma.dispatchOrderG.findFirstOrThrow({ where: { DOGId: o.DOGId }, include: { dispatchOrderU: true } });
    const { onHand } = await reservedOnLot(p.lote);
    console.log(`K4: results ${results.map((r) => r.status).join("/")}; state ${after.DOGEstado}; qty ${after.dispatchOrderU.map((i) => Number(i.DOUCantidad))}; on hand ${onHand}`);
    const shipped = 10 - onHand;
    const qty = Number(after.dispatchOrderU[0]!.DOUCantidad);
    if (after.DOGEstado === "DISPATCHED") {
      assert.equal(shipped, qty, `dispatched ${shipped} but order line says ${qty}`);
    }
  });
});
