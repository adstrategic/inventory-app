/*
  Warnings:

  - A unique constraint covering the columns `[KLKardexId,KLCiudadId,KLLote,KLNroDocumento]` on the table `kardex_lote` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `DOUNroDocumento` to the `dispatch_order_u` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KLNroDocumento` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "kardex_lote_KLKardexId_KLCiudadId_KLLote_key";

-- AlterTable
ALTER TABLE "dispatch_order_u" ADD COLUMN     "DOUNroDocumento" VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE "kardex_lote" ADD COLUMN     "KLNroDocumento" VARCHAR(50) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "kardex_lote_KLKardexId_KLCiudadId_KLLote_KLNroDocumento_key" ON "kardex_lote"("KLKardexId", "KLCiudadId", "KLLote", "KLNroDocumento");
