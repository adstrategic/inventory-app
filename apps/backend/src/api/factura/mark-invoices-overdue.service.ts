import { EstadoFactura } from "../../generated/prisma/client.js";
import { prisma } from "../../core/db.js";
import {
  BUSINESS_TZ,
  toDateStringInTimezone,
} from "../../utils/business-dates.js";

export function parseMarkOverdueDryRun(): boolean {
  const v = (process.env.MARK_INVOICES_OVERDUE_DRY_RUN ?? "")
    .trim()
    .toLowerCase();
  return ["true", "1", "yes"].includes(v);
}

export interface MarkOverdueRunStats {
  dryRun: boolean;
  todayBogota: string;
  candidates: number;
  flipped: number;
}

export async function runMarkInvoicesOverdue(): Promise<MarkOverdueRunStats> {
  const dryRun = parseMarkOverdueDryRun();
  const now = new Date();
  const todayStr = toDateStringInTimezone(now, BUSINESS_TZ);

  // Permissive narrowing: any ACTIVE invoice with outstanding balance and a due date
  // strictly before "now" is a candidate. The Bogota calendar-day check below filters
  // out invoices whose due date is today (so today stays ACTIVE, tomorrow flips).
  const candidates = await prisma.facturag.findMany({
    where: {
      FGEstado: EstadoFactura.ACTIVE,
      FGSaldo: { gt: 0 },
      FGFechaVencimiento: { lt: now },
    },
    select: {
      FGId: true,
      FGOrganizationId: true,
      FGNro: true,
      FGFechaVencimiento: true,
    },
  });

  const idsToFlip = candidates
    .filter(
      (c) =>
        toDateStringInTimezone(c.FGFechaVencimiento, BUSINESS_TZ) < todayStr,
    )
    .map((c) => c.FGId);

  if (dryRun) {
    console.log(
      `[mark-overdue] DRY_RUN today=${todayStr} candidates=${candidates.length} toFlip=${idsToFlip.length}`,
    );
    return {
      dryRun,
      todayBogota: todayStr,
      candidates: candidates.length,
      flipped: idsToFlip.length,
    };
  }

  let flipped = 0;
  if (idsToFlip.length > 0) {
    const res = await prisma.facturag.updateMany({
      where: { FGId: { in: idsToFlip } },
      data: { FGEstado: EstadoFactura.OVERDUE },
    });
    flipped = res.count;
  }

  return {
    dryRun,
    todayBogota: todayStr,
    candidates: candidates.length,
    flipped,
  };
}
