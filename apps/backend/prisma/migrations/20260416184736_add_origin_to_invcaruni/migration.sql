/*
  Warnings:

  - You are about to drop the column `CKOrigen` on the `invcaruni` table. All the data in the column will be lost.
  - Added the required column `CKOrigenId` to the `invcaruni` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "business"."invcaruni_CKOrganizationId_CKOrigen_idx";

-- AlterTable
ALTER TABLE "business"."invcaruni" DROP COLUMN "CKOrigen",
ADD COLUMN     "CKOrigenId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "invcaruni_CKOrganizationId_CKOrigenId_idx" ON "business"."invcaruni"("CKOrganizationId", "CKOrigenId");

-- AddForeignKey
ALTER TABLE "business"."invcaruni" ADD CONSTRAINT "invcaruni_CKOrigenId_fkey" FOREIGN KEY ("CKOrigenId") REFERENCES "business"."paises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
