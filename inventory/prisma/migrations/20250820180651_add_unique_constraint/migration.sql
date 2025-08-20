/*
  Warnings:

  - A unique constraint covering the columns `[TOrganizacionId,TTipo,TClase]` on the table `tmovkar` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "tmovkar_TOrganizacionId_TTipo_TClase_key" ON "tmovkar"("TOrganizacionId", "TTipo", "TClase");
