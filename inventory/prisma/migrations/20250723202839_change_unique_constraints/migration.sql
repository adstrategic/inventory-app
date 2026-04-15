/*
  Warnings:

  - The primary key for the `FACTURAG` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `FVendedorId` on the `FACTURAG` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `FACTURAG` table. All the data in the column will be lost.
  - The primary key for the `FACTURAU` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `facturaG` on the `FACTURAU` table. All the data in the column will be lost.
  - You are about to drop the column `id` on the `FACTURAU` table. All the data in the column will be lost.
  - You are about to alter the column `MPNro` on the `MPROVED` table. The data in that column could be lost. The data in that column will be cast from `Decimal(13,0)` to `Integer`.
  - You are about to alter the column `PPNro` on the `PAPROVEE` table. The data in that column could be lost. The data in that column will be cast from `Decimal(13,0)` to `Integer`.
  - The primary key for the `PCLTEG` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `PCLTEG` table. All the data in the column will be lost.
  - The primary key for the `PCLTEU` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `PCLTEU` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[CNitCedula,organizationId]` on the table `CLTEMAE` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[MPNro,organizationId]` on the table `MPROVED` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[PPNro,organizationId]` on the table `PAPROVEE` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nro,organizationId]` on the table `grupos` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VCorreo,VorganizationId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VTelefono,VorganizationId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VDni,VorganizationId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `FGClienteId` to the `FACTURAG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FUNro` to the `FACTURAU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `FACTURAU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `MPROVEDACUM` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `PAPROVEE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `PCLTEU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `PROVED` table without a default value. This is not possible if the table is not empty.
  - Added the required column `RGClienteId` to the `RCLTEG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `RCLTEG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `RCLTEU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `ROTADO` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `UnidadMedida` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `kardex_facturacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `VorganizationId` to the `vendedores` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_FGNitCedula_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_FVendedorId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_pedidoId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_facturaG_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_pedidoG_fkey";

-- DropForeignKey
ALTER TABLE "RCLTEG" DROP CONSTRAINT "RCLTEG_RGNitCliente_fkey";

-- DropIndex
DROP INDEX "CLTEMAE_CNitCedula_key";

-- DropIndex
DROP INDEX "MPROVED_MPNro_key";

-- DropIndex
DROP INDEX "PCLTEG_PGNro_key";

-- DropIndex
DROP INDEX "grupos_nro_key";

-- DropIndex
DROP INDEX "vendedores_VCorreo_key";

-- DropIndex
DROP INDEX "vendedores_VDni_key";

-- DropIndex
DROP INDEX "vendedores_VTelefono_key";

-- AlterTable
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_pkey",
DROP COLUMN "FVendedorId",
DROP COLUMN "id",
ADD COLUMN     "FGClienteId" INTEGER NOT NULL,
ADD COLUMN     "FGVendedorId" INTEGER,
ALTER COLUMN "FGNro" SET DATA TYPE INTEGER,
ADD CONSTRAINT "FACTURAG_pkey" PRIMARY KEY ("FGNro", "organizationId");

-- AlterTable
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_pkey",
DROP COLUMN "facturaG",
DROP COLUMN "id",
ADD COLUMN     "FUNro" INTEGER NOT NULL,
ADD COLUMN     "organizationId" TEXT NOT NULL,
ADD CONSTRAINT "FACTURAU_pkey" PRIMARY KEY ("FUNro", "organizationId");

-- AlterTable
ALTER TABLE "INVCARUNI" ALTER COLUMN "CKCodigo" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "MPROVED" ALTER COLUMN "MPNro" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "MPROVEDACUM" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "PAPROVEE" ADD COLUMN     "organizationId" TEXT NOT NULL,
ALTER COLUMN "PPNro" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_pkey",
DROP COLUMN "id",
ALTER COLUMN "PGNro" SET DATA TYPE INTEGER,
ADD CONSTRAINT "PCLTEG_pkey" PRIMARY KEY ("PGNro", "organizationId");

-- AlterTable
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_pkey",
DROP COLUMN "id",
ADD COLUMN     "organizationId" TEXT NOT NULL,
ALTER COLUMN "PUNroPedido" SET DATA TYPE INTEGER,
ADD CONSTRAINT "PCLTEU_pkey" PRIMARY KEY ("PUNroPedido", "organizationId");

-- AlterTable
ALTER TABLE "PROVED" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "RCLTEG" ADD COLUMN     "RGClienteId" INTEGER NOT NULL,
ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "RCLTEU" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ROTADO" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "UnidadMedida" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ciudades" ADD COLUMN     "organizationId" TEXT;

-- AlterTable
ALTER TABLE "estados" ADD COLUMN     "organizationId" TEXT;

-- AlterTable
ALTER TABLE "grupos" ALTER COLUMN "nro" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "kardex_facturacion" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "paises" ADD COLUMN     "organizationId" TEXT;

-- AlterTable
ALTER TABLE "vendedores" ADD COLUMN     "VorganizationId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "CLTEMAE_CNitCedula_organizationId_key" ON "CLTEMAE"("CNitCedula", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "MPROVED_MPNro_organizationId_key" ON "MPROVED"("MPNro", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "PAPROVEE_PPNro_organizationId_key" ON "PAPROVEE"("PPNro", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "grupos_nro_organizationId_key" ON "grupos"("nro", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VCorreo_VorganizationId_key" ON "vendedores"("VCorreo", "VorganizationId");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VTelefono_VorganizationId_key" ON "vendedores"("VTelefono", "VorganizationId");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VDni_VorganizationId_key" ON "vendedores"("VDni", "VorganizationId");

-- AddForeignKey
ALTER TABLE "paises" ADD CONSTRAINT "paises_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estados" ADD CONSTRAINT "estados_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ciudades" ADD CONSTRAINT "ciudades_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnidadMedida" ADD CONSTRAINT "UnidadMedida_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ROTADO" ADD CONSTRAINT "ROTADO_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MPROVEDACUM" ADD CONSTRAINT "MPROVEDACUM_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PROVED" ADD CONSTRAINT "PROVED_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPROVEE" ADD CONSTRAINT "PAPROVEE_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_PUNroPedido_organizationId_fkey" FOREIGN KEY ("PUNroPedido", "organizationId") REFERENCES "PCLTEG"("PGNro", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendedores" ADD CONSTRAINT "vendedores_VorganizationId_fkey" FOREIGN KEY ("VorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_facturacion" ADD CONSTRAINT "kardex_facturacion_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_FUNro_organizationId_fkey" FOREIGN KEY ("FUNro", "organizationId") REFERENCES "FACTURAG"("FGNro", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGClienteId_fkey" FOREIGN KEY ("FGClienteId") REFERENCES "CLTEMAE"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGNro_organizationId_fkey" FOREIGN KEY ("FGNro", "organizationId") REFERENCES "PCLTEG"("PGNro", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGVendedorId_fkey" FOREIGN KEY ("FGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_RGClienteId_fkey" FOREIGN KEY ("RGClienteId") REFERENCES "CLTEMAE"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEU" ADD CONSTRAINT "RCLTEU_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
