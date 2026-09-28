-- Adjusted invoice totals: original net total - credit notes + debit notes.
-- The original totals (FGValorTotalNeto / PIGValorTotalNeto) are left as issued.
-- Expand -> backfill -> contract.

-- 1. Expand
ALTER TABLE "business"."facturag" ADD COLUMN "FGValorTotalAjustado" DECIMAL(9,2);
ALTER TABLE "business"."payable_invoice_g" ADD COLUMN "PIGValorTotalAjustado" DECIMAL(9,2);

-- 2. Backfill from the notes already registered against each invoice
UPDATE "business"."facturag" f
SET "FGValorTotalAjustado" = f."FGValorTotalNeto" + COALESCE((
  SELECT SUM(CASE m."MCMovementType"
    WHEN 'DEBIT_NOTE'              THEN m."MCValor"
    WHEN 'CREDIT_NOTE'             THEN -m."MCValor"
    WHEN 'CREDIT_NOTE_WITH_RETURN' THEN -m."MCValor"
    ELSE 0
  END)
  FROM "business"."mov_cxc" m
  WHERE m."MCFacturaId" = f."FGId"
), 0);

UPDATE "business"."payable_invoice_g" p
SET "PIGValorTotalAjustado" = p."PIGValorTotalNeto" + COALESCE((
  SELECT SUM(CASE m."MCPMovementType"
    WHEN 'DEBIT_NOTE'  THEN m."MCPValor"
    WHEN 'CREDIT_NOTE' THEN -m."MCPValor"
    ELSE 0
  END)
  FROM "business"."mov_cxp" m
  WHERE m."MCPPayableInvoiceId" = p."PIGId"
), 0);

-- 3. Contract
ALTER TABLE "business"."facturag" ALTER COLUMN "FGValorTotalAjustado" SET NOT NULL;
ALTER TABLE "business"."payable_invoice_g" ALTER COLUMN "PIGValorTotalAjustado" SET NOT NULL;
