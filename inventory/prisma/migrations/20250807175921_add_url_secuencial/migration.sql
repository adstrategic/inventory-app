/*
  Warnings:

  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `CLTEMAE` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `FACTURAG` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `INVCARUNI` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `KARDEX` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `KARREV` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `MOVKAR` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `MPROVED` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `MPROVEDACUM` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `PAPROVEE` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `PCLTEG` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `PCLTEU` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `PROVED` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `RCLTEG` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `RCLTEU` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `ROTADO` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `TMOVKAR` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `UnidadMedida` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `almacenes` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `grupos` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[organizacionId,orgSecuencia]` on the table `kardex_facturacion` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[VOrganizacionId,orgSecuencia]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `orgSecuencia` to the `CLTEMAE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `FACTURAG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `INVCARUNI` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `KARDEX` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `KARREV` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `MOVKAR` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `MPROVED` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `MPROVEDACUM` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `PAPROVEE` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `PCLTEG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `PCLTEU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `PROVED` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `RCLTEG` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `RCLTEU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `ROTADO` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `TMOVKAR` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `UnidadMedida` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `almacenes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `grupos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `kardex_facturacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orgSecuencia` to the `vendedores` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CLTEMAE" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "FACTURAG" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "INVCARUNI" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "KARDEX" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "KARREV" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "MOVKAR" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "MPROVED" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "MPROVEDACUM" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "PAPROVEE" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "PCLTEG" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "PCLTEU" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "PROVED" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "RCLTEG" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "RCLTEU" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "ROTADO" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "TMOVKAR" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "UnidadMedida" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL,
ALTER COLUMN "nombre" DROP DEFAULT,
ALTER COLUMN "nombre" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "almacenes" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "grupos" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "kardex_facturacion" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "vendedores" ADD COLUMN     "orgSecuencia" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "pedidos_sucursal" (
    "id" SERIAL NOT NULL,
    "organizacionId" TEXT NOT NULL,
    "almacenId" INTEGER NOT NULL,
    "productoId" INTEGER NOT NULL,
    "cantidadPedida" DECIMAL(65,30) NOT NULL,
    "cantidadEntregada" DECIMAL(65,30) NOT NULL,
    "valorUnitario" DECIMAL(11,3) NOT NULL,
    "aprobado" BOOLEAN NOT NULL,
    "pedido" VARCHAR(5) NOT NULL,
    "fechaPedido" DATE NOT NULL,
    "fechaUltimaEntrega" DATE NOT NULL,
    "orgSecuencia" INTEGER NOT NULL,

    CONSTRAINT "pedidos_sucursal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_sucursal_organizacionId_orgSecuencia_key" ON "pedidos_sucursal"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "CLTEMAE_organizacionId_orgSecuencia_key" ON "CLTEMAE"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "FACTURAG_organizacionId_orgSecuencia_key" ON "FACTURAG"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "INVCARUNI_organizacionId_orgSecuencia_key" ON "INVCARUNI"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "KARDEX_organizacionId_orgSecuencia_key" ON "KARDEX"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "KARREV_organizacionId_orgSecuencia_key" ON "KARREV"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "MOVKAR_organizacionId_orgSecuencia_key" ON "MOVKAR"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "MPROVED_organizacionId_orgSecuencia_key" ON "MPROVED"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "MPROVEDACUM_organizacionId_orgSecuencia_key" ON "MPROVEDACUM"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "PAPROVEE_organizacionId_orgSecuencia_key" ON "PAPROVEE"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "PCLTEG_organizacionId_orgSecuencia_key" ON "PCLTEG"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "PCLTEU_organizacionId_orgSecuencia_key" ON "PCLTEU"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "PROVED_organizacionId_orgSecuencia_key" ON "PROVED"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "RCLTEG_organizacionId_orgSecuencia_key" ON "RCLTEG"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "RCLTEU_organizacionId_orgSecuencia_key" ON "RCLTEU"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "ROTADO_organizacionId_orgSecuencia_key" ON "ROTADO"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "TMOVKAR_organizacionId_orgSecuencia_key" ON "TMOVKAR"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "UnidadMedida_organizacionId_orgSecuencia_key" ON "UnidadMedida"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "almacenes_organizacionId_orgSecuencia_key" ON "almacenes"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "grupos_organizacionId_orgSecuencia_key" ON "grupos"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "kardex_facturacion_organizacionId_orgSecuencia_key" ON "kardex_facturacion"("organizacionId", "orgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VOrganizacionId_orgSecuencia_key" ON "vendedores"("VOrganizacionId", "orgSecuencia");

-- AddForeignKey
ALTER TABLE "pedidos_sucursal" ADD CONSTRAINT "pedidos_sucursal_almacenId_fkey" FOREIGN KEY ("almacenId") REFERENCES "almacenes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_sucursal" ADD CONSTRAINT "pedidos_sucursal_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "INVCARUNI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_sucursal" ADD CONSTRAINT "pedidos_sucursal_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
