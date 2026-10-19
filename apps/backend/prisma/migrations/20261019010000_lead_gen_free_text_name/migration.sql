-- AlterTable: add free-text name (nullable first for backfill)
ALTER TABLE "business"."lead_generation_item" ADD COLUMN "LGINombre" VARCHAR(200);

-- Backfill names from catalog products
UPDATE "business"."lead_generation_item" AS lgi
SET "LGINombre" = LEFT(COALESCE(inv."CKDescripcion", 'Untitled'), 200)
FROM "business"."invcaruni" AS inv
WHERE inv."CKId" = lgi."LGIInvcaruniId";

-- Any orphaned rows without a matching product
UPDATE "business"."lead_generation_item"
SET "LGINombre" = 'Untitled'
WHERE "LGINombre" IS NULL;

-- Make required
ALTER TABLE "business"."lead_generation_item" ALTER COLUMN "LGINombre" SET NOT NULL;

-- DropForeignKey
ALTER TABLE "business"."lead_generation_item" DROP CONSTRAINT "lead_generation_item_LGIInvcaruniId_fkey";

-- DropIndex
DROP INDEX "business"."lead_generation_item_LGIOrganizationId_LGIInvcaruniId_key";

-- AlterTable: drop catalog FK column
ALTER TABLE "business"."lead_generation_item" DROP COLUMN "LGIInvcaruniId";
