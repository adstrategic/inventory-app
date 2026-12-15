import {
  Prisma,
  EstadoPurchaseOrder,
  EstadoPayableInvoice,
  EstadoPackageList,
  TipoPurchaseOrder,
} from "../../generated/prisma/client.js";
import { MovCXPType, TipoPago } from "../../generated/prisma/enums.js";
import { prisma } from "../../core/db.js";
import {
  EntityNotFoundError,
  EntityValidationError,
} from "../../errors/EntityErrors.js";
import {
  lockPurchaseOrder,
  lockPurchaseOrderById,
} from "../purchase-order/purchase-order.void.js";
import {
  createPurchaseOrderDocumentRefreshEvents,
  enqueuePurchaseOrderDocumentRefresh,
  syncPurchaseOrderPricesFromInvoices,
} from "../purchase-order/purchase-order.price-sync.js";
import {
  actualizarCostoEntradaConTx,
  leerEntradasParaCosteo,
  obtenerExistenciaLoteRecepcion,
  recomputarCostosPeriodo,
  validarMesCerrado,
} from "../movkar/movkar.service.js";
import {
  asegurarKardexPeriodo,
  isPeriodBefore,
  buildPeriodLabel,
} from "../periodo/periodo.service.js";
import type {
  ListPayableInvoicesQuery,
  RegistrarPayableInvoiceDto,
  RegistrarPayableInvoiceFromPackageListsDto,
  RegistrarPagoPayableDto,
  RegistrarNotaCreditoPayableDto,
  RegistrarNotaDebitoPayableDto,
} from "./payable-invoice.validator.js";
import {
  round2,
  buildPayableInvoiceWhere,
  buildPayableInvoiceOrderBy,
  calcularTotalPayableInvoice,
  calcularNuevoSaldo,
} from "./payable-invoice.utils.js";

interface ListPayableInvoicesOptions extends ListPayableInvoicesQuery {
  organizationId: string;
  limit: number;
}

const headerInclude = {
  mproved: true,
  purchaseOrderG: { include: { mproved: true } },
  purchaseOrders: {
    include: { purchaseOrderG: { include: { mproved: true } } },
  },
  packageLists: {
    include: { purchaseOrderG: true },
    orderBy: { PLGFechaRecepcion: "asc" as const },
  },
  payableInvoiceU: {
    include: {
      invcaruni: { include: { unidadDeMedida: true } },
      packageListU: {
        include: { packageListG: { include: { purchaseOrderG: true } } },
      },
    },
    orderBy: { PIUNro: "asc" as const },
  },
} satisfies Prisma.PayableInvoiceGInclude;

// ===== LISTADO Y CONSULTA =====

export const listPayableInvoices = async (
  options: ListPayableInvoicesOptions,
) => {
  const {
    page,
    limit,
    search,
    estado,
    proveedorId,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    organizationId,
  } = options;

  const skip = (page - 1) * limit;

  const where = buildPayableInvoiceWhere({
    organizationId,
    estado,
    proveedorId,
    dateFrom,
    dateTo,
    search,
  });

  const [payableInvoices, total] = await prisma.$transaction([
    prisma.payableInvoiceG.findMany({
      where,
      skip,
      take: limit,
      orderBy: buildPayableInvoiceOrderBy(sortBy, sortOrder),
      include: {
        mproved: true,
        purchaseOrderG: true,
        purchaseOrders: { include: { purchaseOrderG: true } },
        payableInvoiceU: true,
      },
    }),
    prisma.payableInvoiceG.count({ where }),
  ]);

  return { payableInvoices, total };
};

export const getPayableInvoiceBySecuencia = async (
  orgSecuencia: number,
  organizationId: string,
) => {
  const payableInvoice = await prisma.payableInvoiceG.findUnique({
    where: {
      PIGOrganizationId_PIGOrgSecuencia: {
        PIGOrganizationId: organizationId,
        PIGOrgSecuencia: orgSecuencia,
      },
    },
    include: headerInclude,
  });
  if (!payableInvoice) {
    throw new EntityNotFoundError("Payable invoice not found");
  }
  return payableInvoice;
};

/**
 * Returns the payable invoices linked to a purchase order (via the explicit
 * PO<->Invoice join). A PO's package lists can be spread across several
 * invoices, so the result is an array.
 */
export const getPayableInvoicesByPurchaseOrder = async (
  purchaseOrderSecuencia: number,
  organizationId: string,
) => {
  const purchaseOrder = await prisma.purchaseOrderG.findUnique({
    where: {
      POGOrganizationId_POGOrgSecuencia: {
        POGOrganizationId: organizationId,
        POGOrgSecuencia: purchaseOrderSecuencia,
      },
    },
    select: { POGId: true },
  });
  if (!purchaseOrder) return [];

  const links = await prisma.payableInvoicePurchaseOrder.findMany({
    where: {
      PPOOrganizationId: organizationId,
      PPOPurchaseOrderGId: purchaseOrder.POGId,
    },
    include: { payableInvoice: { include: headerInclude } },
    orderBy: { PPOPayableInvoiceId: "asc" },
  });

  return links.map((link) => link.payableInvoice);
};

/**
 * MAIN purchase orders eligible for invoicing: ISSUED and with at least one
 * package list still awaiting its supplier invoice. Includes those package
 * lists (with items and the price they were received at) so the invoice form
 * can offer them for selection.
 *
 * Each package list also carries `entryPeriod` — the accounting period its
 * kardex entries live in. When that is behind the user's active period, the
 * form warns that a price difference will be recognised in the active period
 * instead of retroactively.
 */
export const listEligiblePurchaseOrders = async (
  organizationId: string,
  search?: string,
  limit = 20,
) => {
  const where: Prisma.PurchaseOrderGWhereInput = {
    POGOrganizationId: organizationId,
    POGTipo: TipoPurchaseOrder.MAIN,
    POGEstado: EstadoPurchaseOrder.ISSUED,
    packageLists: {
      some: { PLGEstado: EstadoPackageList.PENDING_INVOICE },
    },
  };

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { mproved: { MPDescripcion: { contains: search, mode: "insensitive" } } },
      ...(isNumber ? [{ POGNro: searchNumber }] : []),
    ];
  }

  const purchaseOrders = await prisma.purchaseOrderG.findMany({
    where,
    orderBy: { POGNro: "desc" },
    take: limit,
    include: {
      mproved: true,
      packageLists: {
        where: { PLGEstado: EstadoPackageList.PENDING_INVOICE },
        include: {
          packageListU: {
            include: {
              invcaruni: { include: { unidadDeMedida: true } },
              // Negotiated PO price — the invoice form offers it as the default.
              purchaseOrderU: {
                select: { POUId: true, POUValorUnitario: true },
              },
            },
            orderBy: { PLUNro: "asc" },
          },
        },
        orderBy: { PLGFechaRecepcion: "asc" },
      },
    },
  });

  // Resolve each reception's kardex entry in one batched query rather than per
  // line. PackageListU.PLUMovkarId is a plain column (no relation), so the
  // movements are fetched separately.
  const movkarIds = purchaseOrders.flatMap((po) =>
    po.packageLists.flatMap((pl) =>
      pl.packageListU
        .map((item) => item.PLUMovkarId)
        .filter((id): id is number => id != null),
    ),
  );

  const entradaPorMovkar = new Map<
    number,
    { mes: number; ano: number; receptionPrice: number }
  >();
  if (movkarIds.length > 0) {
    const movimientos = await prisma.movkar.findMany({
      where: { MVId: { in: movkarIds }, MVOrganizationId: organizationId },
      select: {
        MVId: true,
        MVCostoUltimo: true,
        kardexDet: { select: { KDMes: true, KDAno: true } },
      },
    });
    for (const mov of movimientos) {
      entradaPorMovkar.set(mov.MVId, {
        mes: mov.kardexDet.KDMes,
        ano: mov.kardexDet.KDAno,
        receptionPrice: Number(mov.MVCostoUltimo ?? 0),
      });
    }
  }

  return purchaseOrders.map((po) => ({
    ...po,
    packageLists: po.packageLists.map((pl) => {
      // Every line of a package list is received in one transaction, so they
      // all share a period; the first resolvable one answers for the list.
      const entryPeriod =
        pl.packageListU
          .map((item) =>
            item.PLUMovkarId != null
              ? entradaPorMovkar.get(item.PLUMovkarId)
              : undefined,
          )
          .find((entrada) => entrada != null) ?? null;

      return {
        ...pl,
        entryPeriod: entryPeriod
          ? { mes: entryPeriod.mes, ano: entryPeriod.ano }
          : null,
        // The price each line's goods entered at, which the form offers as the
        // default so an unchanged invoice needs no cost work at all.
        packageListU: pl.packageListU.map((item) => ({
          ...item,
          receptionPrice:
            item.PLUMovkarId != null
              ? (entradaPorMovkar.get(item.PLUMovkarId)?.receptionPrice ?? 0)
              : 0,
        })),
      };
    }),
  }));
};

// ===== REGISTRO (SECONDARY) =====

/**
 * Confines a date to a period, so a CostVariance always has a well-defined
 * position in that period's chronological replay. The invoice-date picker
 * already restricts this client-side; relying on that would make the replay
 * order depend on the caller.
 */
const clampToPeriod = (fecha: Date, mes: number, ano: number): Date => {
  const first = new Date(2000 + ano, mes - 1, 1);
  const last = new Date(2000 + ano, mes, 0, 23, 59, 59, 999);
  if (fecha < first) return first;
  if (fecha > last) return last;
  return fecha;
};

/**
 * The supplier's own invoice number identifies the document, so the same
 * number cannot be registered twice for the same supplier. Different suppliers
 * may of course reuse the same number.
 */
const assertSupplierInvoiceNumberIsUnique = async (
  PIGNroFactura: string,
  proveedorId: number,
  organizationId: string,
  tx: Prisma.TransactionClient,
) => {
  const existing = await tx.payableInvoiceG.findFirst({
    where: {
      PIGOrganizationId: organizationId,
      PIGProveedorId: proveedorId,
      PIGNroFactura: { equals: PIGNroFactura, mode: "insensitive" },
    },
    select: { PIGNro: true },
  });
  if (existing) {
    throw new EntityValidationError(
      `Invoice number "${PIGNroFactura}" is already registered for this supplier (payable invoice #${existing.PIGNro})`,
    );
  }
};

/**
 * Registers the accounts-payable invoice for an issued SECONDARY purchase
 * order (service lines + amounts, no inventory). MAIN purchase orders are
 * invoiced from the Payable Invoices module by selecting their package lists
 * (see registrarPayableInvoiceFromPackageLists).
 */
export const registrarPayableInvoice = async (
  purchaseOrderSecuencia: number,
  data: RegistrarPayableInvoiceDto,
  organizationId: string,
  usuario: string,
) => {
  const { invoice, refreshEventIds } = await prisma.$transaction(async (tx) => {
    // 1. Load the purchase order (must be an ISSUED SECONDARY, not invoiced).
    await lockPurchaseOrder(tx, organizationId, purchaseOrderSecuencia);
    const purchaseOrder = await tx.purchaseOrderG.findUnique({
      where: {
        POGOrganizationId_POGOrgSecuencia: {
          POGOrganizationId: organizationId,
          POGOrgSecuencia: purchaseOrderSecuencia,
        },
      },
      include: { payableInvoices: true, purchaseOrderU: true },
    });
    if (!purchaseOrder) {
      throw new EntityNotFoundError("Purchase order not found");
    }
    if (purchaseOrder.POGTipo === TipoPurchaseOrder.MAIN) {
      throw new EntityValidationError(
        "Main purchase orders are invoiced from the Payable Invoices module by selecting their package lists",
      );
    }
    if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.ISSUED) {
      throw new EntityValidationError(
        "Only issued purchase orders can be invoiced",
      );
    }
    if (purchaseOrder.payableInvoices.length > 0) {
      throw new EntityValidationError(
        "This purchase order already has a payable invoice",
      );
    }

    await assertSupplierInvoiceNumberIsUnique(
      data.PIGNroFactura,
      purchaseOrder.POGProveedorId,
      organizationId,
      tx,
    );

    // 2. Next sequence / number for payable invoices.
    const ultimo = await tx.payableInvoiceG.findFirst({
      where: { PIGOrganizationId: organizationId },
      orderBy: { PIGOrgSecuencia: "desc" },
    });
    const siguienteSecuencia = (ultimo?.PIGOrgSecuencia || 0) + 1;
    const ultimoNro = await tx.payableInvoiceG.findFirst({
      where: { PIGOrganizationId: organizationId },
      orderBy: { PIGNro: "desc" },
    });
    const siguienteNro = (ultimoNro?.PIGNro || 0) + 1;

    // 3. Line nets and header total (service amounts).
    const computedLines = data.lineas.map((line) => ({
      line,
      neto: round2(line.vrUnitario),
    }));
    const total = calcularTotalPayableInvoice(
      computedLines.map((l) => l.neto),
    );

    // 4. Create the payable invoice header.
    const payableInvoice = await tx.payableInvoiceG.create({
      data: {
        PIGOrganizationId: organizationId,
        PIGPurchaseOrderGId: purchaseOrder.POGId,
        PIGProveedorId: purchaseOrder.POGProveedorId,
        PIGNro: siguienteNro,
        PIGOrgSecuencia: siguienteSecuencia,
        PIGNroFactura: data.PIGNroFactura,
        PIGValorTotalNeto: total,
        PIGValorTotalAjustado: total,
        PIGValorTotalBruto: total,
        PIGTotalIVA: 0,
        PIGSaldo: total,
        PIGEstado: EstadoPayableInvoice.ACTIVE,
        PIGFechaCreado: data.PIGFechaCreado,
        PIGFechaVencimiento: data.PIGFechaVencimiento || null,
        usuario,
      },
    });

    // 5. PO <-> Invoice traceability row (kept uniform with MAIN invoices).
    await tx.payableInvoicePurchaseOrder.create({
      data: {
        PPOOrganizationId: organizationId,
        PPOPayableInvoiceId: payableInvoice.PIGId,
        PPOPurchaseOrderGId: purchaseOrder.POGId,
        usuario,
      },
    });

    // 6. Create the service lines (no inventory movements). Carry the
    // expense-catalog link from the PO line into the invoice line.
    const catalogoGastosByPOUId = new Map(
      purchaseOrder.purchaseOrderU.map((pou) => [
        pou.POUId,
        pou.POUCatalogoGastosId,
      ]),
    );
    let nro = 1;
    for (const { line, neto } of computedLines) {
      await tx.payableInvoiceU.create({
        data: {
          PIUOrganizationId: organizationId,
          PIUPayableInvoiceId: payableInvoice.PIGId,
          PIUPurchaseOrderUId: line.POUId ?? null,
          PIUInvcaruniId: null,
          catalogoGastosCGId:
            line.POUId != null
              ? (catalogoGastosByPOUId.get(line.POUId) ?? null)
              : null,
          PIUNro: nro,
          PIUDescripcion: line.descripcion || "",
          PIUCantidadPedida: null,
          PIUCantidadRecibida: null,
          PIUVrUnitario: line.vrUnitario,
          PIUVrNeto: neto,
          PIUVrBruto: neto,
          PIUMovkarId: null,
          usuario,
        },
      });
      nro += 1;
    }

    // 7. The purchase order follows the invoiced amounts (the agreed ones stay
    //    on record). Only when this invoice billed a different amount is its
    //    PDF regenerated, without emailing the supplier.
    const repricedOrders = await syncPurchaseOrderPricesFromInvoices(
      tx,
      organizationId,
      payableInvoice.PIGId,
      // Only lines of this order: a stray POUId must not reprice another one.
      computedLines
        .map(({ line }) => line.POUId)
        .filter(
          (id): id is number => id != null && catalogoGastosByPOUId.has(id),
        ),
      usuario,
    );
    const refreshEventIds = await createPurchaseOrderDocumentRefreshEvents(
      tx,
      organizationId,
      repricedOrders,
    );

    const invoice = await tx.payableInvoiceG.findUnique({
      where: { PIGId: payableInvoice.PIGId },
      include: headerInclude,
    });
    return { invoice, refreshEventIds };
  });

  enqueuePurchaseOrderDocumentRefresh(refreshEventIds);
  return invoice;
};

// ===== REGISTRO (MAIN, desde package lists) =====

/**
 * Registers a payable invoice that covers 1..N PENDING_INVOICE package lists
 * (possibly from different MAIN purchase orders of the SAME supplier), then
 * reconciles the invoiced prices against the prices the goods were received at.
 * Lines the supplier billed at the purchase order price need no cost work at
 * all; lines that differ either replay their period (when the reception is in
 * the active period, which also corrects exits already made from that stock) or
 * raise a CostVariance (when the reception's period is behind and must stay
 * frozen). Covered package lists become INVOICED. Everything runs in ONE
 * transaction: invoice,
 * traceability, re-cost and status flips succeed or fail together.
 */
export const registrarPayableInvoiceFromPackageLists = async (
  data: RegistrarPayableInvoiceFromPackageListsDto,
  organizationId: string,
  usuario: string,
  mes: number,
  ano: number,
) => {
  const { invoice, refreshEventIds } = await prisma.$transaction(
    async (tx) => {
      // 1. Period guard (fail early with a friendly message).
      await validarMesCerrado(mes, ano, organizationId);

      // 2. Load the selected package lists with items and their POs.
      const plgIds = data.packageLists.map((pl) => pl.PLGId);
      if (new Set(plgIds).size !== plgIds.length) {
        throw new EntityValidationError(
          "Each package list can only be selected once",
        );
      }

      const packageLists = await tx.packageListG.findMany({
        where: { PLGId: { in: plgIds }, PLGOrganizationId: organizationId },
        include: {
          packageListU: {
            include: { purchaseOrderU: true },
            orderBy: { PLUNro: "asc" },
          },
          purchaseOrderG: { include: { mproved: true } },
        },
      });
      if (packageLists.length !== plgIds.length) {
        throw new EntityNotFoundError("One or more package lists not found");
      }

      // 3. Validate state, single supplier and full pricing per package list.
      const proveedorIds = new Set(
        packageLists.map((pl) => pl.purchaseOrderG.POGProveedorId),
      );
      if (proveedorIds.size > 1) {
        throw new EntityValidationError(
          "All selected package lists must belong to purchase orders of the same supplier — an invoice covers a single supplier",
        );
      }
      const proveedorId = packageLists[0]!.purchaseOrderG.POGProveedorId;

      const pricingByPlg = new Map(
        data.packageLists.map((pl) => [pl.PLGId, pl.lineas]),
      );

      type LineaFactura = {
        packageList: (typeof packageLists)[number];
        item: (typeof packageLists)[number]["packageListU"][number];
        vrUnitario: number;
        neto: number;
      };
      const lineas: LineaFactura[] = [];

      for (const packageList of packageLists) {
        if (
          packageList.PLGEstado !== EstadoPackageList.PENDING_INVOICE ||
          packageList.PLGPayableInvoiceId != null
        ) {
          throw new EntityValidationError(
            `Package list #${packageList.PLGNro} has already been costed by another invoice`,
          );
        }

        const pricing = pricingByPlg.get(packageList.PLGId) ?? [];
        const priceByPlu = new Map(
          pricing.map((linea) => [linea.PLUId, linea.vrUnitario]),
        );
        if (priceByPlu.size !== pricing.length) {
          throw new EntityValidationError(
            `Package list #${packageList.PLGNro} has duplicated lines`,
          );
        }

        // A package list is the atomic invoicing unit: EVERY item must be
        // priced by this invoice (partial pricing/splitting is not supported).
        for (const item of packageList.packageListU) {
          const vrUnitario = priceByPlu.get(item.PLUId);
          if (vrUnitario == null) {
            throw new EntityValidationError(
              `Missing unit price for "${item.PLUDescripcion}" in package list #${packageList.PLGNro} — every item of a package list must be priced`,
            );
          }
          priceByPlu.delete(item.PLUId);
          lineas.push({
            packageList,
            item,
            vrUnitario,
            neto: round2(Number(item.PLUCantidad) * vrUnitario),
          });
        }
        if (priceByPlu.size > 0) {
          throw new EntityValidationError(
            `Package list #${packageList.PLGNro} received prices for lines that do not belong to it`,
          );
        }
      }

      const total = calcularTotalPayableInvoice(lineas.map((l) => l.neto));

      await assertSupplierInvoiceNumberIsUnique(
        data.PIGNroFactura,
        proveedorId,
        organizationId,
        tx,
      );

      // 4. Next sequence / number for payable invoices.
      const ultimo = await tx.payableInvoiceG.findFirst({
        where: { PIGOrganizationId: organizationId },
        orderBy: { PIGOrgSecuencia: "desc" },
      });
      const siguienteSecuencia = (ultimo?.PIGOrgSecuencia || 0) + 1;
      const ultimoNro = await tx.payableInvoiceG.findFirst({
        where: { PIGOrganizationId: organizationId },
        orderBy: { PIGNro: "desc" },
      });
      const siguienteNro = (ultimoNro?.PIGNro || 0) + 1;

      // 5. Create the payable invoice header (no direct PO link — the
      //    invoice may span several POs; traceability goes through the join).
      const payableInvoice = await tx.payableInvoiceG.create({
        data: {
          PIGOrganizationId: organizationId,
          PIGPurchaseOrderGId: null,
          PIGProveedorId: proveedorId,
          PIGNro: siguienteNro,
          PIGOrgSecuencia: siguienteSecuencia,
          PIGNroFactura: data.PIGNroFactura,
          PIGValorTotalNeto: total,
          PIGValorTotalAjustado: total,
          PIGValorTotalBruto: total,
          PIGTotalIVA: 0,
          PIGSaldo: total,
          PIGEstado: EstadoPayableInvoice.ACTIVE,
          PIGFechaCreado: data.PIGFechaCreado,
          PIGFechaVencimiento: data.PIGFechaVencimiento || null,
          usuario,
        },
      });

      // 6. PO <-> Invoice traceability rows (one per distinct covered PO).
      const poIds = Array.from(
        new Set(packageLists.map((pl) => pl.PLGPurchaseOrderGId)),
      );
      for (const poId of poIds) {
        await tx.payableInvoicePurchaseOrder.create({
          data: {
            PPOOrganizationId: organizationId,
            PPOPayableInvoiceId: payableInvoice.PIGId,
            PPOPurchaseOrderGId: poId,
            usuario,
          },
        });
      }

      // 7. Invoice lines, ordered by package list then item number. The created
      //    row is kept because a CostVariance references it (see step 8).
      let nro = 1;
      const lineasCreadas: Array<{
        linea: LineaFactura;
        PIUId: number;
      }> = [];
      for (const linea of lineas) {
        const { item, vrUnitario, neto } = linea;
        const created = await tx.payableInvoiceU.create({
          data: {
            PIUOrganizationId: organizationId,
            PIUPayableInvoiceId: payableInvoice.PIGId,
            PIUPurchaseOrderUId: item.PLUPurchaseOrderUId,
            PIUInvcaruniId: item.PLUInvcaruniId,
            PIUNro: nro,
            PIUDescripcion: item.PLUDescripcion,
            PIUCantidadPedida: item.purchaseOrderU?.POUCantidad ?? null,
            PIUCantidadRecibida: item.PLUCantidad,
            PIUVrUnitario: vrUnitario,
            PIUVrNeto: neto,
            PIUVrBruto: neto,
            PIUMovkarId: item.PLUMovkarId,
            PIUPackageListUId: item.PLUId,
            usuario,
          },
        });
        lineasCreadas.push({ linea, PIUId: created.PIUId });
        nro += 1;
      }

      // 8. Reconcile the invoiced price against the price the goods were
      //    received at. Three outcomes per line:
      //
      //      same price          -> nothing to do; the reception already
      //                             computed the average correctly
      //      differs, same period-> rewrite the entry cost and replay, which
      //                             also corrects COGS on sales already made
      //      differs, later period-> the reception's period is reported and
      //                             stays frozen; the difference is recognised
      //                             here, split between the units still on hand
      //                             and those already sold (see CostVariance)
      //
      //    Whichever ran, each touched (product, warehouse) is replayed exactly
      //    once at the end, so both paths produce KCostoPromedio the same way.
      const replayKeys = new Map<
        string,
        { invcaruniId: number; almacenId: number }
      >();

      // One read for every entry this invoice prices, so the common case —
      // the supplier billed what was negotiated — costs no queries at all.
      const entradas = await leerEntradasParaCosteo(
        tx,
        lineasCreadas
          .map(({ linea }) => linea.item.PLUMovkarId)
          .filter((id): id is number => id != null),
      );

      for (const { linea, PIUId } of lineasCreadas) {
        const { item, packageList, vrUnitario } = linea;
        if (item.PLUMovkarId == null) continue;

        const entrada = entradas.get(item.PLUMovkarId);
        if (!entrada) continue;

        // What the goods actually entered inventory at. Legacy receptions that
        // entered at zero cost report 0 here, so their invoice value becomes
        // the full difference and they get costed through the normal path.
        const precioRecepcion = round2(entrada.costoEntrada);
        if (round2(vrUnitario) === precioRecepcion) continue;

        const cantidad = Number(item.PLUCantidad);
        const deltaTotal = round2(cantidad * (vrUnitario - precioRecepcion));

        const mismoPeriodo =
          entrada.entryMes === mes && entrada.entryAno === ano;

        if (mismoPeriodo) {
          await actualizarCostoEntradaConTx(
            tx,
            organizationId,
            item.PLUMovkarId,
            vrUnitario,
            mes,
            ano,
            { skipReplay: true },
          );
        } else if (
          isPeriodBefore(
            { mes: entrada.entryMes, ano: entrada.entryAno },
            { mes, ano },
          )
        ) {
          // Seed BEFORE measuring: a period that has seen no movement for this
          // product has no lot rows, which would read as zero units on hand for
          // stock that is physically in the warehouse.
          await asegurarKardexPeriodo(
            tx,
            organizationId,
            entrada.invcaruniId,
            entrada.almacenId,
            mes,
            ano,
            usuario,
          );

          const enMano = await obtenerExistenciaLoteRecepcion(
            tx,
            organizationId,
            entrada.invcaruniId,
            entrada.almacenId,
            mes,
            ano,
            entrada.lote,
            entrada.loteNroDocumento,
          );

          // Share of the difference belonging to units we still own. The rest
          // belongs to units sold in a period that can no longer be re-costed.
          const enManoCosteable = Math.min(Math.max(enMano, 0), cantidad);
          const valorInventario =
            cantidad > 0
              ? round2((deltaTotal * enManoCosteable) / cantidad)
              : 0;

          await tx.costVariance.create({
            data: {
              CVOrganizationId: organizationId,
              CVInvcaruniId: entrada.invcaruniId,
              CVAlmacenId: entrada.almacenId,
              CVMes: mes,
              CVAno: ano,
              CVFecha: clampToPeriod(data.PIGFechaCreado, mes, ano),
              CVValorInventario: valorInventario,
              CVValorGasto: round2(deltaTotal - valorInventario),
              CVCantidadEnMano: enManoCosteable,
              CVCantidadRecibida: cantidad,
              CVPayableInvoiceUId: PIUId,
              CVMovkarId: item.PLUMovkarId,
              usuario,
            },
          });
        } else {
          throw new EntityValidationError(
            `The reception for "${item.PLUDescripcion}" (package list #${packageList.PLGNro}) belongs to ${buildPeriodLabel(entrada.entryMes, entrada.entryAno)}, which is after the active period. Switch to that period or a later one to register this invoice.`,
          );
        }

        const key = `${entrada.invcaruniId}-${entrada.almacenId}`;
        if (!replayKeys.has(key)) {
          replayKeys.set(key, {
            invcaruniId: entrada.invcaruniId,
            almacenId: entrada.almacenId,
          });
        }
      }

      for (const { invcaruniId, almacenId } of replayKeys.values()) {
        await recomputarCostosPeriodo(
          tx,
          organizationId,
          invcaruniId,
          almacenId,
          mes,
          ano,
        );
      }

      // 9. Mark the covered package lists as invoiced.
      for (const packageList of packageLists) {
        await tx.packageListG.update({
          where: { PLGId: packageList.PLGId },
          data: {
            PLGEstado: EstadoPackageList.INVOICED,
            PLGPayableInvoiceId: payableInvoice.PIGId,
          },
        });
      }

      // 10. Each covered purchase order follows the invoiced prices (weighted
      //     average when a line is billed across several invoices; the agreed
      //     price stays on record). Only orders this invoice billed at a
      //     different price get a regenerated PDF, not emailed.
      //     Locked in id order so two invoices on the same orders serialise
      //     instead of averaging over each other's half-written lines.
      for (const poId of [...poIds].sort((a, b) => a - b)) {
        await lockPurchaseOrderById(tx, poId);
      }
      const repricedOrders = await syncPurchaseOrderPricesFromInvoices(
        tx,
        organizationId,
        payableInvoice.PIGId,
        lineas
          .map((l) => l.item.PLUPurchaseOrderUId)
          .filter((id): id is number => id != null),
        usuario,
      );
      const refreshEventIds = await createPurchaseOrderDocumentRefreshEvents(
        tx,
        organizationId,
        repricedOrders,
      );

      const invoice = await tx.payableInvoiceG.findUnique({
        where: { PIGId: payableInvoice.PIGId },
        include: headerInclude,
      });
      return { invoice, refreshEventIds };
    },
    // The re-cost loop touches every later exit of each product; give the
    // interactive transaction room to finish.
    { timeout: 60_000 },
  );

  enqueuePurchaseOrderDocumentRefresh(refreshEventIds);
  return invoice;
};

// ===== MOVEMENTS (CXP): payments, credit notes, debit notes =====
// Mirror of the accounts-receivable MovCXC flow, keyed to PayableInvoiceG.
// Sign convention: payment (-), simple credit note (-), debit note (+).

const movimientoInclude = {
  walletPayment: { include: { bank: true } },
  creditCardPayment: { include: { bank: true } },
  transferPayment: { include: { bank: true } },
  checkPayment: { include: { bank: true } },
} satisfies Prisma.MovCXPInclude;

/** Rejects movements on a voided invoice. */
const assertPayableInvoiceAllowsMovements = (inv: {
  PIGEstado: EstadoPayableInvoice;
}) => {
  if (inv.PIGEstado === EstadoPayableInvoice.VOIDED) {
    throw new EntityValidationError(
      "No movements can be registered for a voided payable invoice",
    );
  }
};

const obtenerSiguienteNumeroMovCXP = async (
  organizationId: string,
  payableInvoiceId: number,
  tx: Prisma.TransactionClient,
): Promise<number> => {
  const ultimo = await tx.movCXP.findFirst({
    where: {
      MCPOrganizationId: organizationId,
      MCPPayableInvoiceId: payableInvoiceId,
    },
    orderBy: { MCPSecuencia: "desc" },
  });
  return (ultimo?.MCPSecuencia || 0) + 1;
};

const cargarPayableInvoiceParaMovimiento = async (
  orgSecuencia: number,
  organizationId: string,
  tx: Prisma.TransactionClient,
) => {
  const inv = await tx.payableInvoiceG.findUnique({
    where: {
      PIGOrganizationId_PIGOrgSecuencia: {
        PIGOrganizationId: organizationId,
        PIGOrgSecuencia: orgSecuencia,
      },
    },
  });
  if (!inv) {
    throw new EntityNotFoundError("Payable invoice not found");
  }
  return inv;
};

/**
 * Registers a payment against a payable invoice. If the payment covers or
 * exceeds the balance, the invoice is marked PAID with the payment date.
 */
export const registrarPagoPayable = async (
  orgSecuencia: number,
  data: RegistrarPagoPayableDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    const inv = await cargarPayableInvoiceParaMovimiento(
      orgSecuencia,
      organizationId,
      tx,
    );
    assertPayableInvoiceAllowsMovements(inv);

    if (inv.PIGEstado === EstadoPayableInvoice.PAID) {
      throw new EntityValidationError(
        "Payments cannot be registered for a fully paid payable invoice",
      );
    }
    // A payment or note is often agreed before the invoice it settles —
    // negotiated ahead of dispatch or invoicing — so a movement dated before
    // the invoice is legitimate and is no longer rejected. Future dates stay
    // blocked in the form.

    const siguienteNumero = await obtenerSiguienteNumeroMovCXP(
      organizationId,
      inv.PIGId,
      tx,
    );

    const movimiento = await tx.movCXP.create({
      data: {
        MCPOrganizationId: organizationId,
        MCPPayableInvoiceId: inv.PIGId,
        MCPMovementType: MovCXPType.PAYMENT,
        MCPNro: inv.PIGNro,
        MCPNroDocumento: data.MCPNroDocumento,
        MCPDescripcion: data.MCPDescripcion,
        MCPValor: data.MCPValor,
        MCPTipoPago: data.MCPTipoPago,
        MCPFecha: data.MCPFecha,
        MCPSecuencia: siguienteNumero,
        usuario,
      },
    });

    if (data.MCPTipoPago === "WALLET" && data.walletDetails) {
      await tx.walletPaymentCXP.create({
        data: {
          WPMovCXPId: movimiento.MCPId,
          WPOrganizationId: organizationId,
          WPBancoId: data.walletDetails.WPBancoId,
          WPNombreWallet: data.walletDetails.WPNombreWallet,
          WPTelefonoOClave: data.walletDetails.WPTelefonoOClave,
          usuario,
        },
      });
    } else if (data.MCPTipoPago === "CREDIT_CARD" && data.creditCardDetails) {
      await tx.creditCardPaymentCXP.create({
        data: {
          CCPMovCXPId: movimiento.MCPId,
          CCPOrganizationId: organizationId,
          CCPBancoId: data.creditCardDetails.CCPBancoId,
          CCPMarca: data.creditCardDetails.CCPMarca,
          CCPUltimos4Digitos: data.creditCardDetails.CCPUltimos4Digitos,
          usuario,
        },
      });
    } else if (data.MCPTipoPago === "TRANSFER" && data.transferDetails) {
      await tx.transferPaymentCXP.create({
        data: {
          TPMovCXPId: movimiento.MCPId,
          TPOrganizationId: organizationId,
          TPBancoId: data.transferDetails.TPBancoId,
          TPTipoCuenta: data.transferDetails.TPTipoCuenta,
          TPNumeroCuenta: data.transferDetails.TPNumeroCuenta,
          usuario,
        },
      });
    } else if (data.MCPTipoPago === "CHECK" && data.checkDetails) {
      await tx.checkPaymentCXP.create({
        data: {
          CHPMovCXPId: movimiento.MCPId,
          CHPOrganizationId: organizationId,
          CHPBancoId: data.checkDetails.CHPBancoId,
          CHPNumeroCheque: data.checkDetails.CHPNumeroCheque,
          CHPFechaCheque: data.checkDetails.CHPFechaCheque,
          usuario,
        },
      });
    }

    const nuevoSaldo = calcularNuevoSaldo(
      inv.PIGSaldo,
      data.MCPValor,
      "reduce",
    );

    return tx.payableInvoiceG.update({
      where: { PIGId: inv.PIGId },
      data: {
        PIGSaldo: nuevoSaldo,
        ...(nuevoSaldo <= 0 && {
          PIGEstado: EstadoPayableInvoice.PAID,
          PIGFechaPago: new Date(),
        }),
      },
      include: headerInclude,
    });
  });
};

/**
 * Registers a simple credit note (financial balance reduction only — no
 * inventory return). Subtracts from the balance; does not flip to PAID.
 */
export const registrarNotaCreditoPayable = async (
  orgSecuencia: number,
  data: RegistrarNotaCreditoPayableDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    const inv = await cargarPayableInvoiceParaMovimiento(
      orgSecuencia,
      organizationId,
      tx,
    );
    assertPayableInvoiceAllowsMovements(inv);
    if (inv.PIGEstado === EstadoPayableInvoice.PAID) {
      throw new EntityValidationError(
        "Credit notes cannot be registered for a fully paid payable invoice",
      );
    }
    // A payment or note is often agreed before the invoice it settles —
    // negotiated ahead of dispatch or invoicing — so a movement dated before
    // the invoice is legitimate and is no longer rejected. Future dates stay
    // blocked in the form.

    const siguienteNumero = await obtenerSiguienteNumeroMovCXP(
      organizationId,
      inv.PIGId,
      tx,
    );

    await tx.movCXP.create({
      data: {
        MCPOrganizationId: organizationId,
        MCPPayableInvoiceId: inv.PIGId,
        MCPMovementType: MovCXPType.CREDIT_NOTE,
        MCPNro: inv.PIGNro,
        MCPNroDocumento: data.MCPNroDocumento,
        MCPDescripcion: data.MCPDescripcion,
        MCPValor: data.MCPValor,
        MCPTipoPago: TipoPago.CREDITO,
        MCPFecha: data.MCPFecha,
        MCPSecuencia: siguienteNumero,
        usuario,
      },
    });

    const nuevoSaldo = calcularNuevoSaldo(
      inv.PIGSaldo,
      data.MCPValor,
      "reduce",
    );

    return tx.payableInvoiceG.update({
      where: { PIGId: inv.PIGId },
      data: {
        PIGSaldo: nuevoSaldo,
        PIGValorTotalAjustado: { decrement: data.MCPValor },
      },
      include: headerInclude,
    });
  });
};

/**
 * Registers a debit note. Increases the balance (opposite sign from a payment
 * or credit note).
 */
export const registrarNotaDebitoPayable = async (
  orgSecuencia: number,
  data: RegistrarNotaDebitoPayableDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    const inv = await cargarPayableInvoiceParaMovimiento(
      orgSecuencia,
      organizationId,
      tx,
    );
    assertPayableInvoiceAllowsMovements(inv);
    if (inv.PIGEstado === EstadoPayableInvoice.PAID) {
      throw new EntityValidationError(
        "Debit notes cannot be registered for a fully paid payable invoice",
      );
    }
    // A payment or note is often agreed before the invoice it settles —
    // negotiated ahead of dispatch or invoicing — so a movement dated before
    // the invoice is legitimate and is no longer rejected. Future dates stay
    // blocked in the form.

    const siguienteNumero = await obtenerSiguienteNumeroMovCXP(
      organizationId,
      inv.PIGId,
      tx,
    );

    await tx.movCXP.create({
      data: {
        MCPOrganizationId: organizationId,
        MCPPayableInvoiceId: inv.PIGId,
        MCPMovementType: MovCXPType.DEBIT_NOTE,
        MCPNro: inv.PIGNro,
        MCPNroDocumento: data.MCPNroDocumento,
        MCPDescripcion: data.MCPDescripcion,
        MCPValor: data.MCPValor,
        MCPTipoPago: TipoPago.CREDITO,
        MCPFecha: data.MCPFecha,
        MCPSecuencia: siguienteNumero,
        usuario,
      },
    });

    const nuevoSaldo = calcularNuevoSaldo(
      inv.PIGSaldo,
      data.MCPValor,
      "increase",
    );

    return tx.payableInvoiceG.update({
      where: { PIGId: inv.PIGId },
      data: {
        PIGSaldo: nuevoSaldo,
        PIGValorTotalAjustado: { increment: data.MCPValor },
      },
      include: headerInclude,
    });
  });
};

/** Lists all CXP movements (payments/notes) of a payable invoice. */
export const getMovimientosCXP = async (
  orgSecuencia: number,
  organizationId: string,
) => {
  const inv = await prisma.payableInvoiceG.findUnique({
    where: {
      PIGOrganizationId_PIGOrgSecuencia: {
        PIGOrganizationId: organizationId,
        PIGOrgSecuencia: orgSecuencia,
      },
    },
    select: { PIGId: true },
  });
  if (!inv) {
    throw new EntityNotFoundError("Payable invoice not found");
  }

  return prisma.movCXP.findMany({
    where: {
      MCPOrganizationId: organizationId,
      MCPPayableInvoiceId: inv.PIGId,
    },
    include: movimientoInclude,
    orderBy: { creadoOModificado: "desc" },
  });
};
