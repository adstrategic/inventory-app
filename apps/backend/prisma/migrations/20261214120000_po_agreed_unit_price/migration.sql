-- AlterTable
ALTER TABLE "business"."purchase_order_u" ADD COLUMN     "POUValorUnitarioAcordado" DECIMAL(11,2);

-- Backfill: PO lines invoiced before this change follow their invoices, by the
-- same rule the app now applies to every new invoice
-- (src/api/purchase-order/purchase-order.invoiced-prices.ts):
--   * price = Σ net ÷ Σ quantity of the non-voided invoice lines (service lines
--     without quantity count as 1), rounded to cents;
--   * the previous price is kept as the agreed price when any invoice billed a
--     different one.
-- Each issued order whose price moved gets a fresh PDF archived to S3 through
-- the outbox, without emailing the supplier (sendEmail: false), exactly like
-- the event the app queues after an invoice.
WITH invoiced AS (
  SELECT
    pou."POUId",
    pou."POUValorUnitario" AS current_price,
    ROUND(
      SUM(piu."PIUVrNeto") / NULLIF(SUM(COALESCE(piu."PIUCantidadRecibida", 1)), 0),
      2
    ) AS invoiced_price,
    BOOL_OR(ROUND(piu."PIUVrUnitario", 2) <> pou."POUValorUnitario") AS billed_differently
  FROM "business"."purchase_order_u" pou
  JOIN "business"."payable_invoice_u" piu ON piu."PIUPurchaseOrderUId" = pou."POUId"
  JOIN "business"."payable_invoice_g" pig ON pig."PIGId" = piu."PIUPayableInvoiceId"
  WHERE pig."PIGEstado" <> 'VOIDED'
  GROUP BY pou."POUId", pou."POUValorUnitario"
),
repriced AS (
  UPDATE "business"."purchase_order_u" pou
  SET
    "POUValorUnitarioAcordado" = CASE
      WHEN i.billed_differently AND i.current_price IS NOT NULL THEN i.current_price
    END,
    "POUValorUnitario" = i.invoiced_price,
    "creadoOModificado" = NOW()
  FROM invoiced i
  WHERE pou."POUId" = i."POUId"
    AND i.invoiced_price IS NOT NULL
    AND (
      i.current_price IS DISTINCT FROM i.invoiced_price
      OR (i.billed_differently AND i.current_price IS NOT NULL)
    )
  RETURNING
    pou."POUPurchaseOrderGId" AS purchase_order_id,
    i.current_price IS DISTINCT FROM i.invoiced_price AS price_changed
)
INSERT INTO "business"."outbox_events"
  ("organizationId", "eventType", "aggregateType", "aggregateId", "payload", "status", "maxAttempts")
SELECT
  po."POGOrganizationId",
  'PURCHASE_ORDER_ISSUED'::"business"."OutboxEventType",
  'PURCHASE_ORDER'::"business"."AggregateType",
  po."POGId",
  jsonb_build_object(
    'secuencia', po."POGOrgSecuencia",
    'nro', po."POGNro",
    'usuario', po."usuario",
    'organizationId', po."POGOrganizationId",
    'reissue', true,
    'reason', 'INVOICE_PRICE_UPDATE',
    'sendEmail', false
  ),
  'PENDING'::"business"."OutboxStatus",
  3
FROM "business"."purchase_order_g" po
WHERE po."POGEstado" = 'ISSUED'
  AND po."POGId" IN (SELECT purchase_order_id FROM repriced WHERE price_changed);
