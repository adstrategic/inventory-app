/*
  Warnings:

  - You are about to drop the column `KUltimoConteo` on the `kardex_lote` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[KOrganizacionId,KInvcaruniId,KAlmacenId,KMes,KAno]` on the table `kardex` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[KDKardexLoteId,KDFecha,KDMes,KDAno]` on the table `kardex_det` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[KLKardexId,KLCiudadId,KLLote,KLNroDocumento,KLMes,KLAno]` on the table `kardex_lote` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `KAno` to the `kardex` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KMes` to the `kardex` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KDAno` to the `kardex_det` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KDMes` to the `kardex_det` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KLAno` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KLMes` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "kardex_KOrganizacionId_KInvcaruniId_KAlmacenId_key";

-- DropIndex
DROP INDEX "kardex_det_KDKardexLoteId_KDFecha_key";

-- DropIndex
DROP INDEX "kardex_lote_KLKardexId_KLCiudadId_KLLote_KLNroDocumento_key";

-- AlterTable
ALTER TABLE "kardex" ADD COLUMN     "KAno" SMALLINT NOT NULL,
ADD COLUMN     "KMes" SMALLINT NOT NULL;

-- AlterTable
ALTER TABLE "kardex_det" ADD COLUMN     "KDAno" SMALLINT NOT NULL,
ADD COLUMN     "KDMes" SMALLINT NOT NULL;

-- AlterTable
ALTER TABLE "kardex_lote" DROP COLUMN "KUltimoConteo",
ADD COLUMN     "KLAno" SMALLINT NOT NULL,
ADD COLUMN     "KLMes" SMALLINT NOT NULL,
ADD COLUMN     "KLUltimoConteo" DECIMAL(9,2) DEFAULT 0;

-- AlterTable
ALTER TABLE "tmovkar" ALTER COLUMN "TAbreviatura" SET DATA TYPE VARCHAR(10);

-- CreateIndex
CREATE UNIQUE INDEX "kardex_KOrganizacionId_KInvcaruniId_KAlmacenId_KMes_KAno_key" ON "kardex"("KOrganizacionId", "KInvcaruniId", "KAlmacenId", "KMes", "KAno");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_det_KDKardexLoteId_KDFecha_KDMes_KDAno_key" ON "kardex_det"("KDKardexLoteId", "KDFecha", "KDMes", "KDAno");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_lote_KLKardexId_KLCiudadId_KLLote_KLNroDocumento_KLM_key" ON "kardex_lote"("KLKardexId", "KLCiudadId", "KLLote", "KLNroDocumento", "KLMes", "KLAno");
