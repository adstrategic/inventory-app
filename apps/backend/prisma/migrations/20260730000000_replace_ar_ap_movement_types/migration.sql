-- Replace the Tmovkar FK discriminator on the AR/AP ledgers with plain enums.
-- Expand -> backfill -> verify -> contract. Prisma runs each migration inside a
-- transaction, so either every statement below lands or none of them do.

-- 1. New enum types
CREATE TYPE "business"."MovCXCType" AS ENUM ('PAYMENT', 'DEBIT_NOTE', 'CREDIT_NOTE', 'CREDIT_NOTE_WITH_RETURN');
CREATE TYPE "business"."MovCXPType" AS ENUM ('PAYMENT', 'CREDIT_NOTE', 'DEBIT_NOTE');

-- 2. Expand: add the columns nullable so existing rows survive the ALTER
ALTER TABLE "business"."mov_cxc" ADD COLUMN "MCMovementType" "business"."MovCXCType";
ALTER TABLE "business"."mov_cxp" ADD COLUMN "MCPMovementType" "business"."MovCXPType";

-- 3. Backfill from the purpose of the Tmovkar row each ledger row points at
UPDATE "business"."mov_cxc" m
SET "MCMovementType" = CASE t."TProposito"::text
  WHEN 'ABONO'                       THEN 'PAYMENT'
  WHEN 'NOTA_DEBITO'                 THEN 'DEBIT_NOTE'
  WHEN 'NOTA_CREDITO'                THEN 'CREDIT_NOTE'
  WHEN 'NOTA_CREDITO_CON_DEVOLUCION' THEN 'CREDIT_NOTE_WITH_RETURN'
END::"business"."MovCXCType"
FROM "business"."tmovkar" t
WHERE t."TId" = m."MCTipoMovimientoId";

UPDATE "business"."mov_cxp" m
SET "MCPMovementType" = CASE t."TProposito"::text
  WHEN 'ABONO_CXP'        THEN 'PAYMENT'
  WHEN 'NOTA_CREDITO_CXP' THEN 'CREDIT_NOTE'
  WHEN 'NOTA_DEBITO_CXP'  THEN 'DEBIT_NOTE'
END::"business"."MovCXPType"
FROM "business"."tmovkar" t
WHERE t."TId" = m."MCPTipoMovimientoId";

-- 4. Verify: abort the whole migration rather than lose a row's classification
DO $$
DECLARE
  unmapped_cxc INT;
  unmapped_cxp INT;
BEGIN
  SELECT count(*) INTO unmapped_cxc FROM "business"."mov_cxc" WHERE "MCMovementType" IS NULL;
  SELECT count(*) INTO unmapped_cxp FROM "business"."mov_cxp" WHERE "MCPMovementType" IS NULL;
  IF unmapped_cxc > 0 OR unmapped_cxp > 0 THEN
    RAISE EXCEPTION
      'Backfill incomplete: % mov_cxc and % mov_cxp rows point at a Tmovkar with no recognised AR/AP purpose. Run the pre-flight queries and reclassify them first.',
      unmapped_cxc, unmapped_cxp;
  END IF;
END $$;

-- 5. Verify: none of the seven catalog rows is doing double duty as an
--    inventory movement type
DO $$
DECLARE
  still_referenced INT;
BEGIN
  SELECT count(*) INTO still_referenced
  FROM "business"."tmovkar" t
  WHERE t."TProposito"::text IN
      ('ABONO','NOTA_DEBITO','NOTA_CREDITO','NOTA_CREDITO_CON_DEVOLUCION',
       'ABONO_CXP','NOTA_CREDITO_CXP','NOTA_DEBITO_CXP')
    AND (
      EXISTS (SELECT 1 FROM "business"."movkar" k WHERE k."MVTipoMovimientoId" = t."TId")
      OR EXISTS (SELECT 1 FROM "business"."dispatch_order_u" d WHERE d."DOUTipoMovimientoId" = t."TId")
    );
  IF still_referenced > 0 THEN
    RAISE EXCEPTION
      '% AR/AP-purposed tmovkar rows are still referenced by movkar or dispatch_order_u; deleting them would orphan inventory data.',
      still_referenced;
  END IF;
END $$;

-- 6. Contract: enforce the new columns
ALTER TABLE "business"."mov_cxc" ALTER COLUMN "MCMovementType" SET NOT NULL;
ALTER TABLE "business"."mov_cxp" ALTER COLUMN "MCPMovementType" SET NOT NULL;

-- 7. Contract: drop the FKs and the old columns
ALTER TABLE "business"."mov_cxc" DROP CONSTRAINT "mov_cxc_MCTipoMovimientoId_fkey";
ALTER TABLE "business"."mov_cxp" DROP CONSTRAINT "mov_cxp_MCPTipoMovimientoId_fkey";
ALTER TABLE "business"."mov_cxc" DROP COLUMN "MCTipoMovimientoId";
ALTER TABLE "business"."mov_cxp" DROP COLUMN "MCPTipoMovimientoId";

-- 8. Indexes for the type-filtered reads (dashboards, credit/debit note lists)
CREATE INDEX "mov_cxc_MCOrganizationId_MCMovementType_idx" ON "business"."mov_cxc"("MCOrganizationId", "MCMovementType");
CREATE INDEX "mov_cxp_MCPOrganizationId_MCPMovementType_idx" ON "business"."mov_cxp"("MCPOrganizationId", "MCPMovementType");

-- 9. Remove the now-orphaned catalog rows
DELETE FROM "business"."tmovkar"
WHERE "TProposito"::text IN
  ('ABONO','NOTA_DEBITO','NOTA_CREDITO','NOTA_CREDITO_CON_DEVOLUCION',
   'ABONO_CXP','NOTA_CREDITO_CXP','NOTA_DEBITO_CXP');

-- 10. Recreate TipoPropositoMovkar without the seven AR/AP values.
--     Postgres cannot drop a value from an enum in place.
ALTER TYPE "business"."TipoPropositoMovkar" RENAME TO "TipoPropositoMovkar_old";

CREATE TYPE "business"."TipoPropositoMovkar" AS ENUM (
  'DISPATCH_ORDER',
  'DISPATCH_ORDER_DEVOLUCION',
  'DISPATCH_ORDER_ANULACION',
  'FACTURA_DEVOLUCION',
  'PURCHASE_ORDER',
  'PERDIDA_CALIDAD'
);

ALTER TABLE "business"."tmovkar"
  ALTER COLUMN "TProposito" TYPE "business"."TipoPropositoMovkar"
  USING "TProposito"::text::"business"."TipoPropositoMovkar";

DROP TYPE "business"."TipoPropositoMovkar_old";
