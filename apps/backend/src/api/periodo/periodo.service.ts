// src/api/periodo/periodo.service.ts
import { prisma } from "../../core/db.js";

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

/** Spanish month names, index 0 = January */
const MESES_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

/** 2-digit year → 4-digit display year */
export function expandAno(ano: number): number {
  return 2000 + ano;
}

/** Build a human-readable label: "Mayo 2025" */
export function buildPeriodLabel(mes: number, ano: number): string {
  return `${MESES_ES[mes - 1]} ${expandAno(ano)}`;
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

export interface ValidacionPreCierre {
  valido: boolean;
  entradas: EntradaCostoCero[];
  mensaje?: string;
}

/**
 * Validates that no entry movements (TTipo = 1) in the given period have
 * a zero cost (MVEsCostoTemporalCero = true OR MVCostoPrecio = 0).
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

  if (entradasConCostoCero.length > 0) {
    return {
      valido: false,
      entradas: entradasConCostoCero.map((e) => ({
        MVId: e.MVId,
        MVNroDocumento: e.MVNroDocumento,
        MVCostoPrecio: e.MVCostoPrecio !== null ? Number(e.MVCostoPrecio) : null,
        MVEsCostoTemporalCero: e.MVEsCostoTemporalCero,
        invcaruni: { CKDescripcion: e.invcaruni?.CKDescripcion ?? "" },
      })),
      mensaje: `Hay ${entradasConCostoCero.length} entrada(s) con costo cero en el período ${buildPeriodLabel(mes, ano)}. Actualice los costos antes de cerrar.`,
    };
  }

  return {
    valido: true,
    entradas: [],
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
 *  2. Validates no zero-cost entries.
 *  3. In a single transaction:
 *     - Creates new Kardex rows for next period with KExistenciaInicial = KExistenciaFin.
 *     - Creates new KardexLote rows for next period with KLExistenciaInicial = KLExistenciaFin.
 *     - Inserts PeriodoCierre record.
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
    throw new Error(`El período ${buildPeriodLabel(mes, ano)} ya fue cerrado.`);
  }

  // 2. Validate pre-close
  const validacion = await validarPreCierre(organizationId, mes, ano);
  if (!validacion.valido) {
    throw new Error(validacion.mensaje);
  }

  // 3. Compute next period
  const { mes: nextMes, ano: nextAno } = nextPeriod(mes, ano);

  // 4. Load all Kardex records for the period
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
      // Get next OrgSecuencia for new Kardex
      const maxKardex = await tx.kardex.aggregate({
        where: { KOrganizationId: organizationId },
        _max: { KOrgSecuencia: true },
      });
      const nextKardexSeq = (maxKardex._max.KOrgSecuencia ?? 0) + 1;

      // Create new Kardex row for next period
      const newKardex = await tx.kardex.create({
        data: {
          KInvcaruniId: kardex.KInvcaruniId,
          KOrganizationId: kardex.KOrganizationId,
          KAlmacenId: kardex.KAlmacenId,
          KExistenciaInicial: kardex.KExistenciaFin,
          KEntradas: 0,
          KValorEntradas: 0,
          KSalidas: 0,
          KValorSalidas: 0,
          KExistenciaFin: kardex.KExistenciaFin,
          KCostoUltimo: kardex.KCostoUltimo,
          KCostoPromedio: kardex.KCostoPromedio,
          KLValorCostoUltimo: kardex.KLValorCostoUltimo,
          KLValorCostoPromedio: kardex.KLValorCostoPromedio,
          KFechaUltimoConteo: null,
          KUltimoConteo: 0,
          KMes: nextMes,
          KAno: nextAno,
          KExistenciaMin: kardex.KExistenciaMin,
          KExistenciaMax: kardex.KExistenciaMax,
          KTiempoReposicion: kardex.KTiempoReposicion,
          KNroTarjeta: kardex.KNroTarjeta,
          KUltimoDetalle: "",
          KOrgSecuencia: nextKardexSeq,
          creadoOModificado: new Date(),
          usuario,
        },
      });
      kardexCreados++;

      // Create new KardexLote rows for each lot in the period (skip zero-balance lots)
      for (const lote of kardex.kardexLotes) {
        if (Number(lote.KLExistenciaFin) === 0) continue;
        // Check the new KardexLote doesn't already exist (idempotency)
        const existingLote = await tx.kardexLote.findUnique({
          where: {
            kardex_lote_business_key: {
              KLKardexId: newKardex.KId,
              KLCiudadId: lote.KLCiudadId,
              KLLote: lote.KLLote,
              KLNroDocumento: lote.KLNroDocumento,
              KLMes: nextMes,
              KLAno: nextAno,
            },
          },
        });
        if (existingLote) continue;

        await tx.kardexLote.create({
          data: {
            KLKardexId: newKardex.KId,
            KLCiudadId: lote.KLCiudadId,
            KLOrganizationId: lote.KLOrganizationId,
            KLInvcaruniId: lote.KLInvcaruniId,
            KAlmacenId: lote.KAlmacenId,
            KLLote: lote.KLLote,
            KLNroDocumento: lote.KLNroDocumento,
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
            KLFechaUltimoConteo: null,
            KLUltimoConteo: 0,
            KLMes: nextMes,
            KLAno: nextAno,
            creadoOModificado: new Date(),
            usuario,
          },
        });
        kardexLotesCreados++;
      }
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
