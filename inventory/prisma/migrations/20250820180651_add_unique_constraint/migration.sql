/*
  Warnings:

  - A unique constraint covering the columns `[TorganizationId,TTipo,TClase]` on the table `tmovkar` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "tmovkar_TorganizationId_TTipo_TClase_key" ON "tmovkar"("TorganizationId", "TTipo", "TClase");
