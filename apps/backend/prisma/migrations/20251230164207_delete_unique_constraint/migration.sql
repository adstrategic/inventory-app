/*
  Warnings:

  - A unique constraint covering the columns `[FGorganizationId,FGOrgSecuencia]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "facturag_FGorganizationId_FGOrgSecuencia_FGFacturaDeSaldo_key";

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGorganizationId_FGOrgSecuencia_key" ON "facturag"("FGorganizationId", "FGOrgSecuencia");
