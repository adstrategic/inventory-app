import {
  Prisma,
  EstadoPurchaseOrder,
  EstadoPayableInvoice,
  EstadoPackageList,
  TipoPurchaseOrder,
} from "../../generated/prisma/client.js";
import {
  TipoPropositoMovkar,
  TipoPago,
} from "../../generated/prisma/enums.js";
import { prisma } from "../../core/db.js";
import {
  EntityNotFoundError,
  EntityValidationError,
} from "../../errors/EntityErrors.js";
import {
  actualizarCostoEntradaCeroConTx,
  validarMesCerrado,
} from "../movkar/movkar.service.js";
import { toDateStringInTimezone } from "../../utils/business-dates.js";
import type {
  ListPayableInvoicesQuery,
  RegistrarPayableInvoiceDto,
  RegistrarPayableInvoiceFromPackageListsDto,
  RegistrarPagoPayableDto,
  RegistrarNotaCreditoPayableDto,
  RegistrarNotaDebitoPayableDto,
} from "./payable-invoice.validator.js";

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

// ===== HELPERS =====

const round2 = (n: number) => Math.round(n * 100) / 100;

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
    fechaDesde,
    fechaHasta,
    organizationId,
  } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.PayableInvoiceGWhereInput = {
    PIGOrganizationId: organizationId,
  };
  if (estado) where.PIGEstado = estado;
  if (proveedorId) where.PIGProveedorId = proveedorId;
  if (fechaDesde || fechaHasta) {
    where.PIGFechaCreado = {};
    if (fechaDesde) where.PIGFechaCreado.gte = fechaDesde;
    if (fechaHasta) where.PIGFechaCreado.lte = fechaHasta;
  }
  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { PIGNroFactura: { contains: search, mode: "insensitive" } },
      { mproved: { MPDescripcion: { contains: search, mode: "insensitive" } } },
      ...(isNumber ? [{ PIGNro: searchNumber }] : []),
    ];
  }

  const [payableInvoices, total] = await prisma.$transaction([
    prisma.payableInvoiceG.findMany({
      where,
      skip,
      take: limit,
      orderBy: { PIGFechaCreado: "desc" },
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
 * package list still pending cost. Includes the pending package lists (with
 * items) so the invoice form can offer them for selection.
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
      some: { PLGEstado: EstadoPackageList.PENDING_COST },
    },
  };

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { POGNroReferencia: { contains: search, mode: "insensitive" } },
      { mproved: { MPDescripcion: { contains: search, mode: "insensitive" } } },
      ...(isNumber ? [{ POGNro: searchNumber }] : []),
    ];
  }

  return prisma.purchaseOrderG.findMany({
    where,
    orderBy: { POGNro: "desc" },
    take: limit,
    include: {
      mproved: true,
      packageLists: {
        where: { PLGEstado: EstadoPackageList.PENDING_COST },
        include: {
          packageListU: {
            include: { invcaruni: { include: { unidadDeMedida: true } } },
            orderBy: { PLUNro: "asc" },
          },
        },
        orderBy: { PLGFechaRecepcion: "asc" },
      },
    },
  });
};

// ===== REGISTRO (SECONDARY) =====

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
  return prisma.$transaction(async (tx) => {
    // 1. Load the purchase order (must be an ISSUED SECONDARY, not invoiced).
    const purchaseOrder = await tx.purchaseOrderG.findUnique({
      where: {
        POGOrganizationId_POGOrgSecuencia: {
          POGOrganizationId: organizationId,
          POGOrgSecuencia: purchaseOrderSecuencia,
        },
      },
      include: { payableInvoices: true },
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
    const total = round2(computedLines.reduce((sum, l) => sum + l.neto, 0));

    // 4. Create the payable invoice header.
    const payableInvoice = await tx.payableInvoiceG.create({
      data: {
        PIGOrganizationId: organizationId,
        PIGPurchaseOrderGId: purchaseOrder.POGId,
        PIGProveedorId: purchaseOrder.POGProveedorId,
        PIGNro: siguienteNro,
        PIGOrgSecuencia: siguienteSecuencia,
        PIGNroFactura: data.PIGNroFactura || null,
        PIGValorTotalNeto: total,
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

    // 6. Create the service lines (no inventory movements).
    let nro = 1;
    for (const { line, neto } of computedLines) {
      await tx.payableInvoiceU.create({
        data: {
          PIUOrganizationId: organizationId,
          PIUPayableInvoiceId: payableInvoice.PIGId,
          PIUPurchaseOrderUId: line.POUId ?? null,
          PIUInvcaruniId: null,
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

    return tx.payableInvoiceG.findUnique({
      where: { PIGId: payableInvoice.PIGId },
      include: headerInclude,
    });
  });
};

// ===== REGISTRO (MAIN, desde package lists) =====

/**
 * Registers a payable invoice that covers 1..N PENDING_COST package lists
 * (possibly from different MAIN purchase orders of the SAME supplier), then
 * RE-COSTS their zero-cost kardex entries with the invoice unit prices. The
 * re-cost reuses actualizarCostoEntradaCeroConTx, which also corrects the
 * cost of any exits (dispatches/sales) already made from that stock. Covered
 * package lists become COSTED. Everything runs in ONE transaction: invoice,
 * traceability, re-cost and status flips succeed or fail together.
 */
export const registrarPayableInvoiceFromPackageLists = async (
  data: RegistrarPayableInvoiceFromPackageListsDto,
  organizationId: string,
  usuario: string,
  mes: number,
  ano: number,
) => {
  return prisma.$transaction(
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
          packageList.PLGEstado !== EstadoPackageList.PENDING_COST ||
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

      const total = round2(lineas.reduce((sum, l) => sum + l.neto, 0));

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
          PIGNroFactura: data.PIGNroFactura || null,
          PIGValorTotalNeto: total,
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

      // 7. Invoice lines, ordered by package list then item number.
      let nro = 1;
      for (const { item, vrUnitario, neto } of lineas) {
        await tx.payableInvoiceU.create({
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
        nro += 1;
      }

      // 8. RE-COST the zero-cost entries with the invoice unit prices, in
      //    global chronological order (satisfies the sequential validation
      //    among this invoice's own entries). The routine also propagates the
      //    corrected cost to exits already made.
      const recostTargets = lineas
        .filter((l) => l.item.PLUMovkarId != null)
        .map((l) => ({
          movkarId: l.item.PLUMovkarId as number,
          vrUnitario: l.vrUnitario,
          descripcion: l.item.PLUDescripcion,
        }));

      const movimientos = await tx.movkar.findMany({
        where: { MVId: { in: recostTargets.map((t) => t.movkarId) } },
        select: { MVId: true, MVFecha: true },
      });
      const fechaByMovkarId = new Map(
        movimientos.map((m) => [m.MVId, m.MVFecha]),
      );
      recostTargets.sort((a, b) => {
        const fechaA = fechaByMovkarId.get(a.movkarId)?.getTime() ?? 0;
        const fechaB = fechaByMovkarId.get(b.movkarId)?.getTime() ?? 0;
        return fechaA - fechaB || a.movkarId - b.movkarId;
      });

      for (const target of recostTargets) {
        try {
          await actualizarCostoEntradaCeroConTx(
            tx,
            organizationId,
            target.movkarId,
            target.vrUnitario,
            mes,
            ano,
          );
        } catch (error: any) {
          // Earlier zero-cost receptions of the same product must be costed
          // first — translate the sequential-order error into an actionable one.
          if (error?.message?.includes("You must update the entry")) {
            throw new EntityValidationError(
              `Product "${target.descripcion}" has an earlier uncosted reception. Invoice that package list first or include it in this invoice.`,
            );
          }
          throw error;
        }
      }

      // 9. Mark the covered package lists as COSTED.
      for (const packageList of packageLists) {
        await tx.packageListG.update({
          where: { PLGId: packageList.PLGId },
          data: {
            PLGEstado: EstadoPackageList.COSTED,
            PLGPayableInvoiceId: payableInvoice.PIGId,
          },
        });
      }

      return tx.payableInvoiceG.findUnique({
        where: { PIGId: payableInvoice.PIGId },
        include: headerInclude,
      });
    },
    // The re-cost loop touches every later exit of each product; give the
    // interactive transaction room to finish.
    { timeout: 60_000 },
  );
};

// ===== MOVEMENTS (CXP): payments, credit notes, debit notes =====
// Mirror of the accounts-receivable MovCXC flow, keyed to PayableInvoiceG.
// Sign convention: payment (-), simple credit note (-), debit note (+).

const movimientoInclude = {
  tipoMovimiento: true,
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

const obtenerTipoMovimientoCXP = async (
  organizationId: string,
  proposito: TipoPropositoMovkar,
  etiqueta: string,
  tx: Prisma.TransactionClient,
) => {
  const tipoMovimiento = await tx.tmovkar.findFirst({
    where: { TOrganizationId: organizationId, TProposito: proposito },
  });
  if (!tipoMovimiento) {
    throw new EntityValidationError(
      `No movement type configured for ${etiqueta} (${proposito}) was found. Please configure a movement type with that purpose.`,
    );
  }
  return tipoMovimiento;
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
    if (
      toDateStringInTimezone(data.MCPFecha) <
      toDateStringInTimezone(inv.PIGFechaCreado)
    ) {
      throw new EntityValidationError(
        "Payment date cannot be before the invoice date",
      );
    }

    const tipoMovimiento = await obtenerTipoMovimientoCXP(
      organizationId,
      TipoPropositoMovkar.ABONO_CXP,
      "payments",
      tx,
    );
    const siguienteNumero = await obtenerSiguienteNumeroMovCXP(
      organizationId,
      inv.PIGId,
      tx,
    );

    const movimiento = await tx.movCXP.create({
      data: {
        MCPOrganizationId: organizationId,
        MCPPayableInvoiceId: inv.PIGId,
        MCPTipoMovimientoId: tipoMovimiento.TId,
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

    const nuevoSaldo = round2(Number(inv.PIGSaldo) - Number(data.MCPValor));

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
    if (
      toDateStringInTimezone(data.MCPFecha) <
      toDateStringInTimezone(inv.PIGFechaCreado)
    ) {
      throw new EntityValidationError(
        "Movement date cannot be before the invoice date",
      );
    }

    const tipoMovimiento = await obtenerTipoMovimientoCXP(
      organizationId,
      TipoPropositoMovkar.NOTA_CREDITO_CXP,
      "credit notes",
      tx,
    );
    const siguienteNumero = await obtenerSiguienteNumeroMovCXP(
      organizationId,
      inv.PIGId,
      tx,
    );

    await tx.movCXP.create({
      data: {
        MCPOrganizationId: organizationId,
        MCPPayableInvoiceId: inv.PIGId,
        MCPTipoMovimientoId: tipoMovimiento.TId,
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

    const nuevoSaldo = round2(Number(inv.PIGSaldo) - Number(data.MCPValor));

    return tx.payableInvoiceG.update({
      where: { PIGId: inv.PIGId },
      data: { PIGSaldo: nuevoSaldo },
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
    if (
      toDateStringInTimezone(data.MCPFecha) <
      toDateStringInTimezone(inv.PIGFechaCreado)
    ) {
      throw new EntityValidationError(
        "Movement date cannot be before the invoice date",
      );
    }

    const tipoMovimiento = await obtenerTipoMovimientoCXP(
      organizationId,
      TipoPropositoMovkar.NOTA_DEBITO_CXP,
      "debit notes",
      tx,
    );
    const siguienteNumero = await obtenerSiguienteNumeroMovCXP(
      organizationId,
      inv.PIGId,
      tx,
    );

    await tx.movCXP.create({
      data: {
        MCPOrganizationId: organizationId,
        MCPPayableInvoiceId: inv.PIGId,
        MCPTipoMovimientoId: tipoMovimiento.TId,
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

    const nuevoSaldo = round2(Number(inv.PIGSaldo) + Number(data.MCPValor));

    return tx.payableInvoiceG.update({
      where: { PIGId: inv.PIGId },
      data: { PIGSaldo: nuevoSaldo },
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
