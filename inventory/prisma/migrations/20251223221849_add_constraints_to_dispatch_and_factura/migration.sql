/*
  Warnings:

  - A unique constraint covering the columns `[DOGOrganizacionId,DOGNro]` on the table `dispatch_order_g` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[FGOrganizacionId,FGOrgSecuencia,FGFacturaDeSaldo]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[FGOrganizacionId,FGNro,FGFacturaDeSaldo]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "facturag_FGOrganizacionId_FGOrgSecuencia_key";

-- CreateIndex
CREATE UNIQUE INDEX "dispatch_order_g_DOGOrganizacionId_DOGNro_key" ON "dispatch_order_g"("DOGOrganizacionId", "DOGNro");

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGOrganizacionId_FGOrgSecuencia_FGFacturaDeSaldo_key" ON "facturag"("FGOrganizacionId", "FGOrgSecuencia", "FGFacturaDeSaldo");

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGOrganizacionId_FGNro_FGFacturaDeSaldo_key" ON "facturag"("FGOrganizacionId", "FGNro", "FGFacturaDeSaldo");
