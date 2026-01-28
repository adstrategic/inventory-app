/*
  Warnings:

  - You are about to drop the column `CKReferencia` on the `invcaruni` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "invcaruni_CKOrganizacionId_CKReferencia_idx";

-- AlterTable
ALTER TABLE "invcaruni" DROP COLUMN "CKReferencia",
ADD COLUMN     "CKOrigen" VARCHAR(20) NOT NULL DEFAULT 'N/A';

-- CreateIndex
CREATE INDEX "invcaruni_CKOrganizacionId_CKOrigen_idx" ON "invcaruni"("CKOrganizacionId", "CKOrigen");
