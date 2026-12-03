// src/api/periodo/periodo.service.ts
import type { Prisma } from "../../generated/prisma/client.js";
import { EstadoPackageList } from "../../generated/prisma/client.js";
import { prisma } from "../../core/db.js";

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

/** Month names, index 0 = January */
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** 2-digit year → 4-digit display year */
export function expandAno(ano: number): number {
  return 2000 + ano;
}

/** Build a human-readable label: "May 2025" */
export function buildPeriodLabel(mes: number, ano: number): string {
  return `${MONTH_NAMES[mes - 1]} ${expandAno(ano)}`;
}

/** Compute the next period from a given (mes, ano). */
export function nextPeriod(mes: number, ano: number): { mes: number; ano: number } {
  if (mes === 12) {
    return { mes: 1, ano: ano + 1 };
  }
  return { mes: mes + 1, ano };
}

/** Today's (mes, ano) using 2-digit year. */
export function currentPeriod(): { mes: number; ano: number } {
  const now = new Date();
  return {
    mes: now.getMonth() + 1,
    ano: now.getFullYear() % 100,
  };
}

/** Monotonic ordinal for a period, so two periods can be compared directly. */
export function periodIndex(mes: number, ano: number): number {
  return ano * 12 + (mes - 1);
}

/** True when `a` falls strictly before `b`. */
export function isPeriodBefore(
  a: { mes: number; ano: number },
  b: { mes: number; ano: number },
): boolean {
  return periodIndex(a.mes, a.ano) < periodIndex(b.mes, b.ano);
}

// ─────────────────────────────────────────────
// Kardex carry-forward
// ─────────────────────────────────────────────

type KardexConLotes = Prisma.KardexGetPayload<{
  include: { kardexLotes: true };
}>;

/**
 * Carries one Kardex (and its non-empty lots) into the following period:
 * closing existence becomes opening existence, costs are frozen, movement
 * counters reset.
 *
 * Idempotent. The target row may already exist because asegurarKardexPeriodo
 * created it early to receive a CostVariance, in which case it is refreshed
 * rather than duplicated — the closing period is the authority on the balances
 * being carried.
 */
async function carryKardexForward(
  tx: Prisma.TransactionClient,
  kardex: KardexConLotes,
  nextMes: number,
  nextAno: number,
  usuario: string,
  /** Only when really closing the month: ACTIVE reservations move to the new rows. */
  moverReservas = false,
): Promise<{ kardexCreado: boolean; lotesCreados: number }> {
  // Exact closing pool of the period being closed. Carried verbatim so the next
  // period opens on the same value, rather than rebuilding it as
  // units × rounded average — which leaks a few dollars at every boundary.
  const poolFinal =
    Number(kardex.KValorInicial) +
    Number(kardex.KValorEntradas) -
    Number(kardex.KValorSalidas) +
    Number(kardex.KValorAjustes);

  const carriedCosts = {
    KExistenciaInicial: kardex.KExistenciaFin,
    KValorInicial: poolFinal,
    KEntradas: 0,
    KValorEntradas: 0,
    KSalidas: 0,
    KValorSalidas: 0,
    KValorAjustes: 0,
    KExistenciaFin: kardex.KExistenciaFin,
    // Carried even when the product closed at zero stock. The unit costs stay
    // meaningful with nothing on hand — they are what an inventory adjustment
    // falls back to and what the below-cost sale warning compares against — and
    // the value fields are already zero, so nothing is overstated.
    KCostoUltimo: kardex.KCostoUltimo,
    KCostoPromedio: kardex.KCostoPromedio,
    KLValorCostoUltimo: kardex.KLValorCostoUltimo,
    KLValorCostoPromedio: kardex.KLValorCostoPromedio,
  };

  const existente = await tx.kardex.findUnique({
    where: {
      kardex_business_key: {
        KOrganizationId: kardex.KOrganizationId,
        KInvcaruniId: kardex.KInvcaruniId,
        KAlmacenId: kardex.KAlmacenId,
        KMes: nextMes,
        KAno: nextAno,
      },
    },
  });

  let targetKardex = existente;
  let kardexCreado = false;

  if (existente) {
    targetKardex = await tx.kardex.update({
      where: { KId: existente.KId },
      data: { ...carriedCosts, usuario },
    });
  } else {
    const maxKardex = await tx.kardex.aggregate({
      where: { KOrganizationId: kardex.KOrganizationId },
      _max: { KOrgSecuencia: true },
    });

    targetKardex = await tx.kardex.create({
      data: {
        KInvcaruniId: kardex.KInvcaruniId,
        KOrganizationId: kardex.KOrganizationId,
        KAlmacenId: kardex.KAlmacenId,
        ...carriedCosts,
        KFechaUltimoConteo: null,
        KUltimoConteo: 0,
        KMes: nextMes,
        KAno: nextAno,
        KExistenciaMin: kardex.KExistenciaMin,
        KExistenciaMax: kardex.KExistenciaMax,
        KTiempoReposicion: kardex.KTiempoReposicion,
        KNroTarjeta: kardex.KNroTarjeta,
        KUltimoDetalle: "",
        KOrgSecuencia: (maxKardex._max.KOrgSecuencia ?? 0) + 1,
        creadoOModificado: new Date(),
        usuario,
      },
    });
    kardexCreado = true;
  }

  let lotesCreados = 0;

  for (const lote of kardex.kardexLotes) {
    // A lot with no balance left is not worth carrying.
    if (Number(lote.KLExistenciaFin) === 0) continue;

    const carriedLote = {
      KLExistenciaInicial: lote.KLExistenciaFin,
      KLEntradas: 0,
      KLValorEntradas: 0,
      KLSalidas: 0,
      KLValorSalidas: 0,
      KLExistenciaFin: lote.KLExistenciaFin,
      KLCostoUltimo: lote.KLCostoUltimo,
      KLCostoPromedio: lote.KLCostoPromedio,
      KLValorCostoUltimo: lote.KLValorCostoUltimo,
      KLValorCostoPromedio: lote.KLValorCostoPromedio,
      KLFechaUltimaEntrada: lote.KLFechaUltimaEntrada,
    };

    const existingLote = await tx.kardexLote.findUnique({
      where: {
        kardex_lote_business_key: {
          KLKardexId: targetKardex!.KId,
          KLCiudadId: lote.KLCiudadId,
          KLLote: lote.KLLote,
          KLNroDocumento: lote.KLNroDocumento,
          KLMes: nextMes,
          KLAno: nextAno,
        },
      },
    });

    // Reservations point to a period row; without this the new month would not see
    // them and the same stock could be sold twice.
    const moveReservations = async (newKardexLoteId: number) => {
      if (!moverReservas) return;
      await tx.inventoryReservation.updateMany({
        where: { IRKardexLoteId: lote.KLId, IREstado: "ACTIVE" },
        data: { IRKardexLoteId: newKardexLoteId },
      });
    };

    if (existingLote) {
      await tx.kardexLote.update({
        where: { KLId: existingLote.KLId },
        data: { ...carriedLote, usuario },
      });
      await moveReservations(existingLote.KLId);
      continue;
    }

    const nuevoLote = await tx.kardexLote.create({
      data: {
        KLKardexId: targetKardex!.KId,
        KLCiudadId: lote.KLCiudadId,
        KLOrganizationId: lote.KLOrganizationId,
        KLInvcaruniId: lote.KLInvcaruniId,
        KAlmacenId: lote.KAlmacenId,
        KLLote: lote.KLLote,
        KLNroDocumento: lote.KLNroDocumento,
        ...carriedLote,
        KLFechaUltimoConteo: null,
        KLUltimoConteo: 0,
        KLMes: nextMes,
        KLAno: nextAno,
        creadoOModificado: new Date(),
        usuario,
      },
    });
    await moveReservations(nuevoLote.KLId);
    lotesCreados += 1;
  }

  return { kardexCreado, lotesCreados };
}

/**
 * Guarantees a Kardex exists for (product, warehouse) in the target period,
 * seeded from the balances it should have inherited.
 *
 * Needed because only cerrarMes carries balances forward, so a period that has
 * seen no movement for a product has no Kardex or lot rows at all. Dropping a
 * CostVariance into such a period without seeding it first would replay against
 * a zero opening balance, and the on-hand lookup used to split that variance
 * would report zero units for stock that is physically in the warehouse.
 *
 * Walks forward from the most recent period that does have a Kardex. A product
 * that has never moved has nothing to inherit, so nothing is created.
 */
export async function asegurarKardexPeriodo(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  mes: number,
  ano: number,
  usuario: string,
): Promise<void> {
  const objetivo = periodIndex(mes, ano);

  for (;;) {
    const existente = await tx.kardex.findUnique({
      where: {
        kardex_business_key: {
          KOrganizationId: organizationId,
          KInvcaruniId: invcaruniId,
          KAlmacenId: almacenId,
          KMes: mes,
          KAno: ano,
        },
      },
      select: { KId: true },
    });
    if (existente) return;

    // Most recent period at or before the target that does have a Kardex.
    const anteriores = await tx.kardex.findMany({
      where: {
        KOrganizationId: organizationId,
        KInvcaruniId: invcaruniId,
        KAlmacenId: almacenId,
      },
      include: { kardexLotes: true },
      orderBy: [{ KAno: "desc" }, { KMes: "desc" }],
    });

    const origen = anteriores.find(
      (k) => periodIndex(k.KMes, k.KAno) < objetivo,
    );
    // Never moved: nothing to carry forward.
    if (!origen) return;

    const siguiente = nextPeriod(origen.KMes, origen.KAno);
    await carryKardexForward(
      tx,
      { ...origen, kardexLotes: origen.kardexLotes },
      siguiente.mes,
      siguiente.ano,
      usuario,
    );

    // Loop until the target period itself exists — the gap may span months.
  }
}

// ─────────────────────────────────────────────
// Period listing
// ─────────────────────────────────────────────

export interface PeriodoItem {
  mes: number;
  ano: number;
  label: string;
  cerrado: boolean;
}

/**
 * Returns all distinct periods that have Kardex records for the org,
 * plus the current calendar month if not already in the list.
 * Sorted oldest → newest.
 */
export async function obtenerPeriodosDisponibles(
  organizationId: string,
): Promise<PeriodoItem[]> {
  // Get all distinct (KMes, KAno) pairs from Kardex
  const rows = await prisma.kardex.findMany({
    where: { KOrganizationId: organizationId },
    select: { KMes: true, KAno: true },
    distinct: ["KMes", "KAno"],
    orderBy: [{ KAno: "asc" }, { KMes: "asc" }],
  });

  // Get closed periods for decoration
  const cierres = await prisma.periodoCierre.findMany({
    where: { organizationId },
    select: { mes: true, ano: true },
  });
  const cierreSet = new Set(cierres.map((c) => `${c.mes}-${c.ano}`));

  const { mes: currentMes, ano: currentAno } = currentPeriod();
  const result: PeriodoItem[] = rows.map((r) => ({
    mes: r.KMes,
    ano: r.KAno,
    label: buildPeriodLabel(r.KMes, r.KAno),
    cerrado: cierreSet.has(`${r.KMes}-${r.KAno}`),
  }));

  // Append current month if not already present
  const alreadyHasCurrent = result.some(
    (p) => p.mes === currentMes && p.ano === currentAno,
  );
  if (!alreadyHasCurrent) {
    result.push({
      mes: currentMes,
      ano: currentAno,
      label: buildPeriodLabel(currentMes, currentAno),
      cerrado: cierreSet.has(`${currentMes}-${currentAno}`),
    });
  }

  return result;
}

// ─────────────────────────────────────────────
// Active period (per user)
// ─────────────────────────────────────────────

/**
 * Returns the user's currently selected working period.
 * Falls back to: latest closed period + 1 month, or current calendar month.
 */
export async function getPeriodoActivo(
  userId: string,
  organizationId: string,
): Promise<{ mes: number; ano: number }> {
  const row = await prisma.periodoActivo.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
  });
  if (row) {
    return { mes: row.mes, ano: row.ano };
  }

  // Default: next period after last closed, or current month
  const lastClosed = await obtenerUltimoPeriodoCerrado(organizationId);
  if (lastClosed) {
    return nextPeriod(lastClosed.mes, lastClosed.ano);
  }
  return currentPeriod();
}

/**
 * Upserts the user's active period.
 */
export async function setPeriodoActivo(
  userId: string,
  organizationId: string,
  mes: number,
  ano: number,
): Promise<void> {
  await prisma.periodoActivo.upsert({
    where: { userId_organizationId: { userId, organizationId } },
    update: { mes, ano },
    create: { userId, organizationId, mes, ano },
  });
}

// ─────────────────────────────────────────────
// Period status & closing guard
// ─────────────────────────────────────────────

export async function obtenerUltimoPeriodoCerrado(
  organizationId: string,
): Promise<{ mes: number; ano: number } | null> {
  const row = await prisma.periodoCierre.findFirst({
    where: { organizationId },
    orderBy: [{ ano: "desc" }, { mes: "desc" }],
    select: { mes: true, ano: true },
  });
  return row ?? null;
}

/**
 * Returns true when the previous calendar month has not been closed.
 * This is the trigger for showing the "Cierre de Mes" modal.
 *
 * Logic:
 *  - Compute the previous calendar month (relative to today).
 *  - If there is no PeriodoCierre for that month → needsClosing = true.
 *  - If the DB has no Kardex records at all → needsClosing = false
 *    (nothing to close yet).
 */
export async function necesitaCierre(organizationId: string): Promise<{
  necesitaCierre: boolean;
  periodoACerrar: { mes: number; ano: number } | null;
  ultimoPeriodoCerrado: { mes: number; ano: number } | null;
}> {
  const hoy = new Date();
  // Compute previous month
  const prevDate = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
  const prevMes = prevDate.getMonth() + 1;
  const prevAno = prevDate.getFullYear() % 100;

  // Check if there are any Kardex records for this org at all
  const hasAnyKardex = await prisma.kardex.findFirst({
    where: { KOrganizationId: organizationId },
    select: { KId: true },
  });

  const ultimoPeriodoCerrado = await obtenerUltimoPeriodoCerrado(organizationId);

  if (!hasAnyKardex) {
    // Nothing to close yet
    return {
      necesitaCierre: false,
      periodoACerrar: null,
      ultimoPeriodoCerrado,
    };
  }

  // Check whether the previous month has a PeriodoCierre record
  const cierrePrevio = await prisma.periodoCierre.findUnique({
    where: {
      organizationId_mes_ano: {
        organizationId,
        mes: prevMes,
        ano: prevAno,
      },
    },
  });

  const needs = !cierrePrevio;
  return {
    necesitaCierre: needs,
    periodoACerrar: needs ? { mes: prevMes, ano: prevAno } : null,
    ultimoPeriodoCerrado,
  };
}

// ─────────────────────────────────────────────
// Pre-close validation
// ─────────────────────────────────────────────

export interface EntradaCostoCero {
  MVId: number;
  MVNroDocumento: string;
  MVCostoPrecio: number | null;
  MVEsCostoTemporalCero: boolean;
  invcaruni: { CKDescripcion: string };
}

export interface PackageListPendiente {
  PLGId: number;
  PLGNro: string;
  PLGOrgSecuencia: number;
  PLGFechaRecepcion: Date;
  proveedor: string;
  purchaseOrderNro: number;
}

export interface TotalesVarianza {
  valorInventario: number;
  valorGasto: number;
}

export interface ValidacionPreCierre {
  /**
   * Advisory only — the close is never blocked. Kept in the payload so the UI
   * can require an explicit confirmation when something is outstanding.
   */
  valido: boolean;
  entradas: EntradaCostoCero[];
  packageListsPendientes: PackageListPendiente[];
  varianzas: TotalesVarianza;
  mensaje?: string;
}

/**
 * Reports what is still outstanding in a period, for the close confirmation.
 *
 * NOTHING HERE BLOCKS THE CLOSE. Receptions are costed at the purchase order
 * price the moment they arrive, so a period is always internally consistent
 * even when an invoice has not turned up yet. If that invoice later disagrees
 * with the PO price, the difference is recognised in the period it is
 * registered in — see CostVariance — never retroactively here.
 *
 * Reports three things:
 *  - legacy zero-cost entries (receptions from before receptions were costed);
 *  - package lists still awaiting their supplier invoice;
 *  - purchase price variance already absorbed by this period.
 */
export async function validarPreCierre(
  organizationId: string,
  mes: number,
  ano: number,
): Promise<ValidacionPreCierre> {
  const entradasConCostoCero = await prisma.movkar.findMany({
    where: {
      MVOrganizationId: organizationId,
      kardexDet: {
        KDMes: mes,
        KDAno: ano,
      },
      tmovkar: {
        TTipo: 1, // Entry movements only
        TAjusteInventario: false, // Inventory adjustments intentionally have 0 cost
      },
      OR: [
        { MVEsCostoTemporalCero: true },
        // MVCostoPrecio is the selling price (0 on entries is normal).
        // MVCostoSalida is the actual inventory cost applied on entry movements.
        { MVCostoSalida: { equals: 0 } },
      ],
    },
    select: {
      MVId: true,
      MVNroDocumento: true,
      MVCostoPrecio: true,
      MVEsCostoTemporalCero: true,
      invcaruni: {
        select: { CKDescripcion: true },
      },
    },
    take: 50, // Cap at 50 for response size
  });

  const pendientes = await prisma.packageListG.findMany({
    where: {
      PLGOrganizationId: organizationId,
      PLGEstado: EstadoPackageList.PENDING_INVOICE,
      PLGFechaRecepcion: {
        gte: new Date(expandAno(ano), mes - 1, 1),
        lt: new Date(expandAno(ano), mes, 1),
      },
    },
    select: {
      PLGId: true,
      PLGNro: true,
      PLGOrgSecuencia: true,
      PLGFechaRecepcion: true,
      purchaseOrderG: {
        select: { POGNro: true, mproved: { select: { MPDescripcion: true } } },
      },
    },
    orderBy: { PLGFechaRecepcion: "asc" },
    take: 50,
  });

  const varianzas = await prisma.costVariance.aggregate({
    where: { CVOrganizationId: organizationId, CVMes: mes, CVAno: ano },
    _sum: { CVValorInventario: true, CVValorGasto: true },
  });

  const entradas = entradasConCostoCero.map((e) => ({
    MVId: e.MVId,
    MVNroDocumento: e.MVNroDocumento,
    MVCostoPrecio: e.MVCostoPrecio !== null ? Number(e.MVCostoPrecio) : null,
    MVEsCostoTemporalCero: e.MVEsCostoTemporalCero,
    invcaruni: { CKDescripcion: e.invcaruni?.CKDescripcion ?? "" },
  }));

  const packageListsPendientes = pendientes.map((pl) => ({
    PLGId: pl.PLGId,
    PLGNro: pl.PLGNro,
    PLGOrgSecuencia: pl.PLGOrgSecuencia,
    PLGFechaRecepcion: pl.PLGFechaRecepcion,
    proveedor: pl.purchaseOrderG?.mproved?.MPDescripcion ?? "",
    purchaseOrderNro: pl.purchaseOrderG?.POGNro ?? 0,
  }));

  const warnings: string[] = [];
  if (entradas.length > 0) {
    warnings.push(
      `${entradas.length} zero-cost ${entradas.length === 1 ? "entry" : "entries"} (receptions from before receptions were costed on arrival)`,
    );
  }
  if (packageListsPendientes.length > 0) {
    warnings.push(
      `${packageListsPendientes.length} package ${packageListsPendientes.length === 1 ? "list" : "lists"} not yet invoiced; any price difference will be applied to a later period`,
    );
  }

  return {
    valido: warnings.length === 0,
    entradas,
    packageListsPendientes,
    varianzas: {
      valorInventario: Number(varianzas._sum.CVValorInventario ?? 0),
      valorGasto: Number(varianzas._sum.CVValorGasto ?? 0),
    },
    mensaje:
      warnings.length > 0
        ? `${buildPeriodLabel(mes, ano)}: ${warnings.join("; ")}.`
        : undefined,
  };
}

// ─────────────────────────────────────────────
// Month-end closing
// ─────────────────────────────────────────────

export interface CierreResult {
  kardexCreados: number;
  kardexLotesCreados: number;
  periodoActual: { mes: number; ano: number };
  periodoNuevo: { mes: number; ano: number };
}

/**
 * Executes the month-end inventory closing process:
 *  1. Validates period is not already closed.
 *  2. In a single transaction:
 *     - Carries each Kardex (and its non-empty lots) into the next period.
 *     - Inserts PeriodoCierre record.
 *
 * Costing state does NOT block the close. Receptions are costed on arrival, so
 * the period is consistent whether or not every supplier invoice has turned up;
 * a late invoice that disagrees with the PO price is recognised in the period it
 * is registered in. validarPreCierre still reports what is outstanding so the
 * caller can confirm with the user first.
 */
export async function cerrarMes(
  organizationId: string,
  mes: number,
  ano: number,
  usuario: string,
): Promise<CierreResult> {
  // 1. Check not already closed
  const yaExiste = await prisma.periodoCierre.findUnique({
    where: { organizationId_mes_ano: { organizationId, mes, ano } },
  });
  if (yaExiste) {
    throw new Error(
      `Period ${buildPeriodLabel(mes, ano)} has already been closed.`,
    );
  }

  // 2. Compute next period
  const { mes: nextMes, ano: nextAno } = nextPeriod(mes, ano);

  // 3. Load all Kardex records for the period
  const kardexRecords = await prisma.kardex.findMany({
    where: {
      KOrganizationId: organizationId,
      KMes: mes,
      KAno: ano,
    },
    include: {
      kardexLotes: {
        where: { KLMes: mes, KLAno: ano },
      },
    },
  });

  let kardexCreados = 0;
  let kardexLotesCreados = 0;

  await prisma.$transaction(async (tx) => {
    for (const kardex of kardexRecords) {
      // Rows for the next period may already exist: asegurarKardexPeriodo
      // creates them early when a CostVariance has to land in a period that has
      // seen no movement yet. carryKardexForward refreshes those instead of
      // duplicating them — the closing period is the authority on the balances.
      const { kardexCreado, lotesCreados } = await carryKardexForward(
        tx,
        kardex,
        nextMes,
        nextAno,
        usuario,
        true,
      );
      if (kardexCreado) kardexCreados++;
      kardexLotesCreados += lotesCreados;
    }

    // Create PeriodoCierre record
    await tx.periodoCierre.create({
      data: {
        organizationId,
        mes,
        ano,
        cerradoPor: usuario,
      },
    });
  });

  return {
    kardexCreados,
    kardexLotesCreados,
    periodoActual: { mes, ano },
    periodoNuevo: { mes: nextMes, ano: nextAno },
  };
}

// ─────────────────────────────────────────────
// Period lock validation (used by movkar service)
// ─────────────────────────────────────────────

/**
 * Returns true if the period is OPEN (movements allowed).
 * Returns false if the period is CLOSED (movements blocked).
 */
export async function esPeriodoAbierto(
  organizationId: string,
  mes: number,
  ano: number,
): Promise<boolean> {
  const cierre = await prisma.periodoCierre.findUnique({
    where: { organizationId_mes_ano: { organizationId, mes, ano } },
  });
  return !cierre; // true = open, false = closed
}
