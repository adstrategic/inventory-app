/*
  Warnings:

  - A unique constraint covering the columns `[LDOrganizationId,LDBlueBookNumber]` on the table `lead` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "business"."lead_LDOrganizationId_LDBlueBookNumber_idx";

-- DropIndex
DROP INDEX "business"."lead_LDOrganizationId_LDEmail_key";

-- AlterTable
ALTER TABLE "business"."lead" ADD COLUMN     "LDActivo" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "lead_LDOrganizationId_LDEmail_idx" ON "business"."lead"("LDOrganizationId", "LDEmail");

-- CreateIndex
CREATE UNIQUE INDEX "lead_LDOrganizationId_LDBlueBookNumber_key" ON "business"."lead"("LDOrganizationId", "LDBlueBookNumber");
