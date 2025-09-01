/*
  Warnings:

  - You are about to drop the column `CTelefono` on the `cltemae` table. All the data in the column will be lost.
  - You are about to drop the column `KLAlmacenId` on the `kardex_lote` table. All the data in the column will be lost.
  - You are about to drop the column `KLLoteId` on the `kardex_lote` table. All the data in the column will be lost.
  - You are about to drop the column `KLUltimoConteo` on the `kardex_lote` table. All the data in the column will be lost.
  - You are about to drop the column `MVLoteId` on the `movkar` table. All the data in the column will be lost.
  - You are about to drop the column `MPCorreo` on the `mproved` table. All the data in the column will be lost.
  - You are about to drop the column `MPTelefono` on the `mproved` table. All the data in the column will be lost.
  - You are about to drop the `lotes` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[KLKardexId,KLCiudadId,KLLote]` on the table `kardex_lote` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[MVOrganizacionId,MVSecuencial]` on the table `movkar` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `CTelefono1` to the `cltemae` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CTelefono2` to the `cltemae` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KFechaUltimoConteo` to the `kardex` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KDCiudadId` to the `kardex_det` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KDLote` to the `kardex_det` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KAlmacenId` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KFechaUltimoConteo` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KLCiudadId` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `KLLote` to the `kardex_lote` table without a default value. This is not possible if the table is not empty.
  - Added the required column `MVCiudadId` to the `movkar` table without a default value. This is not possible if the table is not empty.
  - Added the required column `MVLote` to the `movkar` table without a default value. This is not possible if the table is not empty.
  - Added the required column `MVSecuencial` to the `movkar` table without a default value. This is not possible if the table is not empty.
  - Added the required column `MPCorreo1` to the `mproved` table without a default value. This is not possible if the table is not empty.
  - Added the required column `MPTelefono1` to the `mproved` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "kardex_lote" DROP CONSTRAINT "kardex_lote_KLAlmacenId_fkey";

-- DropForeignKey
ALTER TABLE "kardex_lote" DROP CONSTRAINT "kardex_lote_KLLoteId_fkey";

-- DropForeignKey
ALTER TABLE "lotes" DROP CONSTRAINT "lotes_ciudadId_fkey";

-- DropForeignKey
ALTER TABLE "lotes" DROP CONSTRAINT "lotes_invcaruniId_fkey";

-- DropForeignKey
ALTER TABLE "lotes" DROP CONSTRAINT "lotes_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "movkar" DROP CONSTRAINT "movkar_MVLoteId_fkey";

-- DropIndex
DROP INDEX "kardex_det_KDOrganizacionId_KDFecha_idx";

-- DropIndex
DROP INDEX "kardex_lote_KLOrganizacionId_KLExistenciaFin_idx";

-- DropIndex
DROP INDEX "kardex_lote_KLOrganizacionId_KLInvcaruniId_KLAlmacenId_KLLo_key";

-- AlterTable
ALTER TABLE "cltemae" DROP COLUMN "CTelefono",
ADD COLUMN     "CTelefono1" DECIMAL(11,0) NOT NULL,
ADD COLUMN     "CTelefono2" DECIMAL(11,0) NOT NULL,
ALTER COLUMN "CCorreo2" DROP NOT NULL;

-- AlterTable
ALTER TABLE "kardex" ADD COLUMN     "KFechaUltimoConteo" DATE NOT NULL,
ADD COLUMN     "KLValorCostoPromedio" DECIMAL(9,2) NOT NULL DEFAULT 0,
ADD COLUMN     "KLValorCostoUltimo" DECIMAL(9,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "kardex_det" ADD COLUMN     "KDCiudadId" INTEGER NOT NULL,
ADD COLUMN     "KDLote" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "kardex_lote" DROP COLUMN "KLAlmacenId",
DROP COLUMN "KLLoteId",
DROP COLUMN "KLUltimoConteo",
ADD COLUMN     "KAlmacenId" INTEGER NOT NULL,
ADD COLUMN     "KFechaUltimoConteo" DATE NOT NULL,
ADD COLUMN     "KLCiudadId" INTEGER NOT NULL,
ADD COLUMN     "KLLote" INTEGER NOT NULL,
ADD COLUMN     "KLValorCostoPromedio" DECIMAL(9,2) NOT NULL DEFAULT 0,
ADD COLUMN     "KLValorCostoUltimo" DECIMAL(9,2) NOT NULL DEFAULT 0,
ADD COLUMN     "KUltimoConteo" DECIMAL(9,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "movkar" DROP COLUMN "MVLoteId",
ADD COLUMN     "MVCiudadId" INTEGER NOT NULL,
ADD COLUMN     "MVLote" INTEGER NOT NULL,
ADD COLUMN     "MVSecuencial" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "mproved" DROP COLUMN "MPCorreo",
DROP COLUMN "MPTelefono",
ADD COLUMN     "MPCorreo1" TEXT NOT NULL,
ADD COLUMN     "MPCorreo2" TEXT,
ADD COLUMN     "MPTelefono1" TEXT NOT NULL,
ADD COLUMN     "MPTelefono2" TEXT;

-- DropTable
DROP TABLE "lotes";

-- CreateIndex
CREATE INDEX "idx_kardex_det_fecha" ON "kardex_det"("KDFecha");

-- CreateIndex
CREATE INDEX "kardex_lote_KLExistenciaFin_idx" ON "kardex_lote"("KLExistenciaFin");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_lote_KLKardexId_KLCiudadId_KLLote_key" ON "kardex_lote"("KLKardexId", "KLCiudadId", "KLLote");

-- CreateIndex
CREATE INDEX "idx_movkar_org_fecha" ON "movkar"("MVOrganizacionId", "MVFecha");

-- CreateIndex
CREATE INDEX "idx_movkar_org_inventario" ON "movkar"("MVOrganizacionId", "MVInvcaruniId", "MVAlmacenId");

-- CreateIndex
CREATE UNIQUE INDEX "movkar_MVOrganizacionId_MVSecuencial_key" ON "movkar"("MVOrganizacionId", "MVSecuencial");

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KLCiudadId_fkey" FOREIGN KEY ("KLCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_lote" ADD CONSTRAINT "kardex_lote_KAlmacenId_fkey" FOREIGN KEY ("KAlmacenId") REFERENCES "almacenes"("ALId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_det" ADD CONSTRAINT "kardex_det_KDCiudadId_fkey" FOREIGN KEY ("KDCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVCiudadId_fkey" FOREIGN KEY ("MVCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "movkar_MVTipoMovimientoId_MVFecha_idx" RENAME TO "idx_movkar_tipo_fecha";

-- RenameIndex
ALTER INDEX "movkar_MVTipoMovimientoId_MVNroDocumento_idx" RENAME TO "idx_movkar_tipo_doc";
