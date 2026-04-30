/*
  Warnings:

  - You are about to drop the column `CActividad` on the `CLTEMAE` table. All the data in the column will be lost.
  - You are about to drop the column `CAsociado` on the `CLTEMAE` table. All the data in the column will be lost.
  - You are about to drop the column `CDistrito` on the `CLTEMAE` table. All the data in the column will be lost.
  - You are about to drop the column `CVendedor` on the `CLTEMAE` table. All the data in the column will be lost.
  - You are about to drop the column `nitCedula` on the `CLTEMAE` table. All the data in the column will be lost.
  - You are about to alter the column `CCupoAutorizado` on the `CLTEMAE` table. The data in that column could be lost. The data in that column will be cast from `Decimal(7,2)` to `Integer`.
  - You are about to alter the column `CAbonos` on the `CLTEMAE` table. The data in that column could be lost. The data in that column will be cast from `Decimal(7,2)` to `Integer`.
  - You are about to drop the column `FGVendedor` on the `FACTURAG` table. All the data in the column will be lost.
  - You are about to drop the column `PGVendedor` on the `PCLTEG` table. All the data in the column will be lost.
  - You are about to drop the column `RGVendedor` on the `RCLTEG` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[CNitCedula]` on the table `CLTEMAE` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `CCorreo1` to the `CLTEMAE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CCorreo2` to the `CLTEMAE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CDiasParaVencerFactura` to the `CLTEMAE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CNitCedula` to the `CLTEMAE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CRecordatorioPostVencido` to the `CLTEMAE` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_FGNitCedula_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEG" DROP CONSTRAINT "RCLTEG_RGNitCliente_fkey";

-- DropIndex
DROP INDEX "CLTEMAE_CActividad_idx";

-- DropIndex
DROP INDEX "CLTEMAE_CDistrito_CRazonSocial_idx";

-- DropIndex
DROP INDEX "CLTEMAE_CVendedor_CRazonSocial_idx";

-- DropIndex
DROP INDEX "CLTEMAE_nitCedula_key";

-- DropIndex
DROP INDEX "FACTURAG_FGVendedor_idx";

-- DropIndex
DROP INDEX "PCLTEG_PGVendedor_idx";

-- DropIndex
DROP INDEX "RCLTEG_RGVendedor_idx";

-- AlterTable
ALTER TABLE "CLTEMAE" DROP COLUMN "CActividad",
DROP COLUMN "CAsociado",
DROP COLUMN "CDistrito",
DROP COLUMN "CVendedor",
DROP COLUMN "nitCedula",
ADD COLUMN     "CCorreo1" TEXT NOT NULL,
ADD COLUMN     "CCorreo2" TEXT NOT NULL,
ADD COLUMN     "CDiasParaVencerFactura" DECIMAL(2,0) NOT NULL,
ADD COLUMN     "CNitCedula" BIGINT NOT NULL,
ADD COLUMN     "CRecordatorioPostVencido" DECIMAL(2,0) NOT NULL,
ADD COLUMN     "CVendedorVId" INTEGER,
ALTER COLUMN "CNombreCliente" SET DATA TYPE TEXT,
ALTER COLUMN "CCupoAutorizado" SET DEFAULT 0,
ALTER COLUMN "CCupoAutorizado" SET DATA TYPE INTEGER,
ALTER COLUMN "CAbonos" SET DEFAULT 0,
ALTER COLUMN "CAbonos" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "FACTURAG" DROP COLUMN "FGVendedor",
ADD COLUMN     "FVendedorId" INTEGER;

-- AlterTable
ALTER TABLE "PCLTEG" DROP COLUMN "PGVendedor",
ADD COLUMN     "PGVendedorId" INTEGER;

-- AlterTable
ALTER TABLE "RCLTEG" DROP COLUMN "RGVendedor",
ADD COLUMN     "RGVendedorId" INTEGER;

-- CreateTable
CREATE TABLE "vendedores" (
    "VId" SERIAL NOT NULL,
    "VNombre" TEXT NOT NULL,
    "VApellido" TEXT NOT NULL,
    "VCorreo" TEXT NOT NULL,
    "VTelefono" TEXT NOT NULL,
    "VDni" TEXT NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "vendedores_pkey" PRIMARY KEY ("VId")
);

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VCorreo_key" ON "vendedores"("VCorreo");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VTelefono_key" ON "vendedores"("VTelefono");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VDni_key" ON "vendedores"("VDni");

-- CreateIndex
CREATE UNIQUE INDEX "CLTEMAE_CNitCedula_key" ON "CLTEMAE"("CNitCedula");

-- AddForeignKey
ALTER TABLE "PCLTEG" ADD CONSTRAINT "PCLTEG_PGVendedorId_fkey" FOREIGN KEY ("PGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CLTEMAE" ADD CONSTRAINT "CLTEMAE_CVendedorVId_fkey" FOREIGN KEY ("CVendedorVId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGNitCedula_fkey" FOREIGN KEY ("FGNitCedula") REFERENCES "CLTEMAE"("CNitCedula") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FVendedorId_fkey" FOREIGN KEY ("FVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_RGNitCliente_fkey" FOREIGN KEY ("RGNitCliente") REFERENCES "CLTEMAE"("CNitCedula") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_RGVendedorId_fkey" FOREIGN KEY ("RGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;
