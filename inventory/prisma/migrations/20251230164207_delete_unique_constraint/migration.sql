/*
  Warnings:

  - A unique constraint covering the columns `[FGOrganizacionId,FGOrgSecuencia]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "facturag_FGOrganizacionId_FGOrgSecuencia_FGFacturaDeSaldo_key";

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGOrganizacionId_FGOrgSecuencia_key" ON "facturag"("FGOrganizacionId", "FGOrgSecuencia");
