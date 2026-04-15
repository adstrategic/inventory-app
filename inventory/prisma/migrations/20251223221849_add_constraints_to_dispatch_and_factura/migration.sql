/*
  Warnings:

  - A unique constraint covering the columns `[DOGorganizationId,DOGNro]` on the table `dispatch_order_g` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[FGorganizationId,FGOrgSecuencia,FGFacturaDeSaldo]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[FGorganizationId,FGNro,FGFacturaDeSaldo]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "facturag_FGorganizationId_FGOrgSecuencia_key";

-- CreateIndex
CREATE UNIQUE INDEX "dispatch_order_g_DOGorganizationId_DOGNro_key" ON "dispatch_order_g"("DOGorganizationId", "DOGNro");

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGorganizationId_FGOrgSecuencia_FGFacturaDeSaldo_key" ON "facturag"("FGorganizationId", "FGOrgSecuencia", "FGFacturaDeSaldo");

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGorganizationId_FGNro_FGFacturaDeSaldo_key" ON "facturag"("FGorganizationId", "FGNro", "FGFacturaDeSaldo");
