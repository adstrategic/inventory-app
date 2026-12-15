import {
  EstadoPayableInvoice,
  EstadoPurchaseOrder,
  type Prisma,
} from "../../generated/prisma/client.js";
import { outboxProcessQueue } from "../../queue/queues.js";
import { outboxEmailPayload } from "../../utils/outbox-email-payload.js";
import { decidePurchaseOrderLinePrice } from "./purchase-order.invoiced-prices.js";

/**
 * After invoice `payableInvoiceId` bills PO lines, moves each line's price to
 * what was invoiced (see purchase-order.invoiced-prices.ts) and returns the
 * purchase orders that need a new invoiced-prices PDF: those where this invoice
 * billed some line at a price other than the PO's. An invoice at the PO's
 * prices returns nothing, so no PDF is generated. Runs inside the invoice's
 * transaction; callers lock the purchase orders first so concurrent invoices
 * see each other's lines.
 */
export async function syncPurchaseOrderPricesFromInvoices(
  tx: Prisma.TransactionClient,
  organizationId: string,
  payableInvoiceId: number,
  pouIds: readonly number[],
  usuario: string,
): Promise<number[]> {
  const ids = Array.from(new Set(pouIds));
  if (ids.length === 0) return [];

  const lines = await tx.purchaseOrderU.findMany({
    where: { POUId: { in: ids }, POUOrganizationId: organizationId },
    select: {
      POUId: true,
      POUPurchaseOrderGId: true,
      POUValorUnitario: true,
      POUValorUnitarioAcordado: true,
      payableInvoiceU: {
        where: {
          payableInvoice: { PIGEstado: { not: EstadoPayableInvoice.VOIDED } },
        },
        select: {
          PIUPayableInvoiceId: true,
          PIUCantidadRecibida: true,
          PIUVrUnitario: true,
          PIUVrNeto: true,
        },
      },
    },
  });

  const changedOrders = new Set<number>();
  for (const line of lines) {
    const decision = decidePurchaseOrderLinePrice({
      current:
        line.POUValorUnitario == null ? null : Number(line.POUValorUnitario),
      agreed:
        line.POUValorUnitarioAcordado == null
          ? null
          : Number(line.POUValorUnitarioAcordado),
      invoiced: line.payableInvoiceU.map((piu) => ({
        cantidad:
          piu.PIUCantidadRecibida == null
            ? null
            : Number(piu.PIUCantidadRecibida),
        vrUnitario: Number(piu.PIUVrUnitario),
        vrNeto: Number(piu.PIUVrNeto),
      })),
      billedNow: line.payableInvoiceU
        .filter((piu) => piu.PIUPayableInvoiceId === payableInvoiceId)
        .map((piu) => ({ vrUnitario: Number(piu.PIUVrUnitario) })),
    });
    if (!decision) continue;
    if (decision.needsNewPdf) changedOrders.add(line.POUPurchaseOrderGId);
    if (!decision.changed) continue;

    await tx.purchaseOrderU.update({
      where: { POUId: line.POUId },
      data: {
        POUValorUnitario: decision.price,
        POUValorUnitarioAcordado: decision.agreed,
        creadoOModificado: new Date(),
        usuario,
      },
    });
  }

  return Array.from(changedOrders);
}

/**
 * Queues a fresh PDF of each purchase order, archived to S3 as a new version
 * and NOT emailed: the same PURCHASE_ORDER_ISSUED path a re-issue uses, with
 * sendEmail: false. Returns the outbox event ids to enqueue after commit.
 */
export async function createPurchaseOrderDocumentRefreshEvents(
  tx: Prisma.TransactionClient,
  organizationId: string,
  purchaseOrderIds: readonly number[],
): Promise<number[]> {
  if (purchaseOrderIds.length === 0) return [];

  const purchaseOrders = await tx.purchaseOrderG.findMany({
    where: {
      POGId: { in: [...purchaseOrderIds] },
      POGOrganizationId: organizationId,
      POGEstado: EstadoPurchaseOrder.ISSUED,
    },
    select: { POGId: true, POGOrgSecuencia: true, POGNro: true, usuario: true },
  });

  const eventIds: number[] = [];
  for (const po of purchaseOrders) {
    const event = await tx.outboxEvent.create({
      data: {
        organizationId,
        eventType: "PURCHASE_ORDER_ISSUED",
        aggregateType: "PURCHASE_ORDER",
        aggregateId: po.POGId,
        payload: {
          secuencia: po.POGOrgSecuencia,
          nro: po.POGNro,
          usuario: po.usuario,
          organizationId,
          // Not a re-issue: names the PDF "invoiced-prices", never "reissued".
          reason: "INVOICE_PRICE_UPDATE",
          ...outboxEmailPayload(undefined, false),
        },
        status: "PENDING",
        maxAttempts: 3,
      },
    });
    eventIds.push(event.id);
  }
  return eventIds;
}

/** Hands committed refresh events to the worker; the cron retries on failure. */
export function enqueuePurchaseOrderDocumentRefresh(eventIds: readonly number[]) {
  for (const eventId of eventIds) {
    outboxProcessQueue
      .add("process-purchase-order-issued", { eventId })
      .catch((err) =>
        console.error(
          "[queue] Failed to enqueue PURCHASE_ORDER_ISSUED (price update) outbox event, cron will retry:",
          err,
        ),
      );
  }
}
