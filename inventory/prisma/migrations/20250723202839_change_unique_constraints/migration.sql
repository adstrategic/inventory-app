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
  - A unique constraint covering the columns `[CNitCedula,organizacionId]` on the table `CLTEMAE` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[MPNro,organizacionId]` on the table `MPROVED` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[PPNro,organizacionId]` on the table `PAPROVEE` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nro,organizacionId]` on the table `grupos` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VCorreo,VOrganizacionId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VTelefono,VOrganizacionId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VDni,VOrganizacionId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `FGClienteId` to the `FACTURAG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FUNro` to the `FACTURAU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `FACTURAU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `MPROVEDACUM` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `PAPROVEE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `PCLTEU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `PROVED` table without a default value. This is not possible if the table is not empty.
  - Added the required column `RGClienteId` to the `RCLTEG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `RCLTEG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `RCLTEU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `ROTADO` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `UnidadMedida` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `kardex_facturacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `VOrganizacionId` to the `vendedores` table without a default value. This is not possible if the table is not empty.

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
ADD CONSTRAINT "FACTURAG_pkey" PRIMARY KEY ("FGNro", "organizacionId");

-- AlterTable
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_pkey",
DROP COLUMN "facturaG",
DROP COLUMN "id",
ADD COLUMN     "FUNro" INTEGER NOT NULL,
ADD COLUMN     "organizacionId" TEXT NOT NULL,
ADD CONSTRAINT "FACTURAU_pkey" PRIMARY KEY ("FUNro", "organizacionId");

-- AlterTable
ALTER TABLE "INVCARUNI" ALTER COLUMN "CKCodigo" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "MPROVED" ALTER COLUMN "MPNro" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "MPROVEDACUM" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "PAPROVEE" ADD COLUMN     "organizacionId" TEXT NOT NULL,
ALTER COLUMN "PPNro" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_pkey",
DROP COLUMN "id",
ALTER COLUMN "PGNro" SET DATA TYPE INTEGER,
ADD CONSTRAINT "PCLTEG_pkey" PRIMARY KEY ("PGNro", "organizacionId");

-- AlterTable
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_pkey",
DROP COLUMN "id",
ADD COLUMN     "organizacionId" TEXT NOT NULL,
ALTER COLUMN "PUNroPedido" SET DATA TYPE INTEGER,
ADD CONSTRAINT "PCLTEU_pkey" PRIMARY KEY ("PUNroPedido", "organizacionId");

-- AlterTable
ALTER TABLE "PROVED" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "RCLTEG" ADD COLUMN     "RGClienteId" INTEGER NOT NULL,
ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "RCLTEU" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ROTADO" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "UnidadMedida" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ciudades" ADD COLUMN     "organizacionId" TEXT;

-- AlterTable
ALTER TABLE "estados" ADD COLUMN     "organizacionId" TEXT;

-- AlterTable
ALTER TABLE "grupos" ALTER COLUMN "nro" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "kardex_facturacion" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "paises" ADD COLUMN     "organizacionId" TEXT;

-- AlterTable
ALTER TABLE "vendedores" ADD COLUMN     "VOrganizacionId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "CLTEMAE_CNitCedula_organizacionId_key" ON "CLTEMAE"("CNitCedula", "organizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "MPROVED_MPNro_organizacionId_key" ON "MPROVED"("MPNro", "organizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "PAPROVEE_PPNro_organizacionId_key" ON "PAPROVEE"("PPNro", "organizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "grupos_nro_organizacionId_key" ON "grupos"("nro", "organizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VCorreo_VOrganizacionId_key" ON "vendedores"("VCorreo", "VOrganizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VTelefono_VOrganizacionId_key" ON "vendedores"("VTelefono", "VOrganizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VDni_VOrganizacionId_key" ON "vendedores"("VDni", "VOrganizacionId");

-- AddForeignKey
ALTER TABLE "paises" ADD CONSTRAINT "paises_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estados" ADD CONSTRAINT "estados_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ciudades" ADD CONSTRAINT "ciudades_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnidadMedida" ADD CONSTRAINT "UnidadMedida_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ROTADO" ADD CONSTRAINT "ROTADO_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MPROVEDACUM" ADD CONSTRAINT "MPROVEDACUM_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PROVED" ADD CONSTRAINT "PROVED_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAPROVEE" ADD CONSTRAINT "PAPROVEE_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_PUNroPedido_organizacionId_fkey" FOREIGN KEY ("PUNroPedido", "organizacionId") REFERENCES "PCLTEG"("PGNro", "organizacionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendedores" ADD CONSTRAINT "vendedores_VOrganizacionId_fkey" FOREIGN KEY ("VOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kardex_facturacion" ADD CONSTRAINT "kardex_facturacion_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_FUNro_organizacionId_fkey" FOREIGN KEY ("FUNro", "organizacionId") REFERENCES "FACTURAG"("FGNro", "organizacionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGClienteId_fkey" FOREIGN KEY ("FGClienteId") REFERENCES "CLTEMAE"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGNro_organizacionId_fkey" FOREIGN KEY ("FGNro", "organizacionId") REFERENCES "PCLTEG"("PGNro", "organizacionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_FGVendedorId_fkey" FOREIGN KEY ("FGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEG" ADD CONSTRAINT "RCLTEG_RGClienteId_fkey" FOREIGN KEY ("RGClienteId") REFERENCES "CLTEMAE"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RCLTEU" ADD CONSTRAINT "RCLTEU_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
