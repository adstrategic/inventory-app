// Kardex and KardexLote rows are per period: the same lot has one row for every
// month it was carried into. A lookup that does not filter by KMes/KAno picks an
// arbitrary month, which is either stale or does not contain the lot at all.
import type { Prisma } from "../../generated/prisma/client.js";
import { esPeriodoAbierto } from "../periodo/periodo.service.js";

/** The user's active working period (2-digit year). */
export interface Periodo {
  mes: number;
  ano: number;
}

export interface LoteKey {
  organizationId: string;
  invcaruniId: number;
  almacenId: number;
  lote: string;
  nroDocumento: string;
}

export function formatPeriodo({ mes, ano }: Periodo): string {
  return `${mes}/${2000 + ano}`;
}

export async function assertPeriodoAbierto(
  organizationId: string,
  periodo: Periodo,
): Promise<void> {
  if (!(await esPeriodoAbierto(organizationId, periodo.mes, periodo.ano))) {
    throw new Error(
      `Period ${formatPeriodo(periodo)} is closed. Switch to an open period.`,
    );
  }
}

function loteWhere(key: LoteKey): Prisma.KardexLoteWhereInput {
  return {
    KLOrganizationId: key.organizationId,
    KLInvcaruniId: key.invcaruniId,
    KAlmacenId: key.almacenId,
    KLLote: key.lote,
    KLNroDocumento: key.nroDocumento,
  };
}

/**
 * The lot row to validate, reserve or discharge stock from: the one of the active
 * period, which must be open. Never falls back to another month.
 */
export async function obtenerKardexLoteOperativo(
  tx: Prisma.TransactionClient,
  key: LoteKey,
  periodo: Periodo,
  productName?: string,
) {
  await assertPeriodoAbierto(key.organizationId, periodo);

  const kardexLote = await tx.kardexLote.findFirst({
    where: { ...loteWhere(key), KLMes: periodo.mes, KLAno: periodo.ano },
    orderBy: { KLId: "asc" },
  });

  if (!kardexLote) {
    const product = productName ? ` for product ${productName}` : "";
    throw new Error(
      `Lot ${key.lote} (Doc: ${key.nroDocumento}) not found${product} in period ${formatPeriodo(periodo)}`,
    );
  }

  return kardexLote;
}

/**
 * For stock coming back (returns, voids, credit notes). A lot that ran out is not
 * carried into the next month, so it may have no row in the period yet: the entry
 * movement creates it. `enPeriodo` is null in that case and `referencia` is the
 * most recent row of the lot.
 */
export async function buscarKardexLoteParaReingreso(
  tx: Prisma.TransactionClient,
  key: LoteKey,
  periodo: Periodo,
) {
  const enPeriodo = await tx.kardexLote.findFirst({
    where: { ...loteWhere(key), KLMes: periodo.mes, KLAno: periodo.ano },
    orderBy: { KLId: "asc" },
  });

  const referencia =
    enPeriodo ??
    (await tx.kardexLote.findFirst({
      where: loteWhere(key),
      orderBy: [{ KLAno: "desc" }, { KLMes: "desc" }, { KLId: "asc" }],
    }));

  return { enPeriodo, referencia };
}

/**
 * Row locks on the kardex lots (and their parent kardex) an operation is about to
 * validate or move, always in ascending id order so concurrent operations can't deadlock.
 * Prevents two orders from both seeing the same "available" stock.
 */
export async function lockKardexLotes(
  tx: Prisma.TransactionClient,
  kardexLoteIds: number[],
) {
  const ids = [...new Set(kardexLoteIds)].sort((a, b) => a - b);
  if (ids.length === 0) return;
  const lots = await tx.kardexLote.findMany({
    where: { KLId: { in: ids } },
    select: { KLKardexId: true },
  });
  const kardexIds = [...new Set(lots.map((l) => l.KLKardexId))].sort(
    (a, b) => a - b,
  );
  for (const id of kardexIds) {
    await tx.$queryRaw`SELECT "KId" FROM "business"."kardex" WHERE "KId" = ${id} FOR UPDATE`;
  }
  for (const id of ids) {
    await tx.$queryRaw`SELECT "KLId" FROM "business"."kardex_lote" WHERE "KLId" = ${id} FOR UPDATE`;
  }
}
