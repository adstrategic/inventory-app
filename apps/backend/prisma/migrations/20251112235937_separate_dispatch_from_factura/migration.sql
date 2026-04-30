/*
  Warnings:

  - The values [DRAFT,EMITTED,INVOICED] on the enum `EstadoFactura` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `FGAprobado` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGDespachado` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGFechaDespacho` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGFechaEmision` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGFechaFacturacion` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FUReservado` on the `facturau` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[FGDispatchOrderGId]` on the table `facturag` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "EstadoDispatchOrder" AS ENUM ('DRAFT', 'EMITTED', 'INVOICED', 'CANCELLED');

-- AlterEnum
BEGIN;
CREATE TYPE "EstadoFactura_new" AS ENUM ('ACTIVE', 'PAID', 'OVERDUE', 'CANCELLED');
ALTER TABLE "facturag" ALTER COLUMN "FGEstado" DROP DEFAULT;
ALTER TABLE "facturag" ALTER COLUMN "FGEstado" TYPE "EstadoFactura_new" USING ("FGEstado"::text::"EstadoFactura_new");
ALTER TYPE "EstadoFactura" RENAME TO "EstadoFactura_old";
ALTER TYPE "EstadoFactura_new" RENAME TO "EstadoFactura";
DROP TYPE "EstadoFactura_old";
ALTER TABLE "facturag" ALTER COLUMN "FGEstado" SET DEFAULT 'ACTIVE';
COMMIT;

-- AlterTable
ALTER TABLE "facturag" DROP COLUMN "FGAprobado",
DROP COLUMN "FGDespachado",
DROP COLUMN "FGFechaDespacho",
DROP COLUMN "FGFechaEmision",
DROP COLUMN "FGFechaFacturacion",
ADD COLUMN     "FGDispatchOrderGId" INTEGER,
ADD COLUMN     "FGFechaPago" DATE,
ALTER COLUMN "FGEstado" SET DEFAULT 'ACTIVE';

-- AlterTable
ALTER TABLE "facturau" DROP COLUMN "FUReservado";

-- CreateTable
CREATE TABLE "dispatch_order_g" (
    "DOGId" SERIAL NOT NULL,
    "DOGorganizationId" TEXT NOT NULL,
    "DOGPurchaseOrderId" INTEGER,
    "DOGVendedorId" INTEGER,
    "DOGClienteId" INTEGER NOT NULL,
    "DOGCiudadId" INTEGER NOT NULL,
    "DOGNro" INTEGER NOT NULL,
    "DOGOrgSecuencia" INTEGER NOT NULL,
    "DOGPago" "TipoPago" NOT NULL,
    "DOGTipo" SMALLINT NOT NULL,
    "DOGZona" SMALLINT NOT NULL,
    "DOGValorTotalNeto" INTEGER NOT NULL,
    "DOGValorTotalBruto" INTEGER NOT NULL,
    "DOGEstado" "EstadoDispatchOrder" NOT NULL DEFAULT 'DRAFT',
    "DOGAprobado" VARCHAR(5) NOT NULL,
    "DOGDespachado" VARCHAR(5) NOT NULL,
    "DOGFechaCreado" DATE NOT NULL,
    "DOGFechaEmision" DATE,
    "DOGFechaDespacho" DATE,
    "DOGFechaFacturacion" DATE,
    "DOGTelefono1" TEXT NOT NULL,
    "DOGTelefono2" TEXT,
    "DOGCorreo1" TEXT NOT NULL,
    "DOGCorreo2" TEXT,
    "DOGDireccionEntrega" VARCHAR(50) NOT NULL,
    "DOGCondicion1" VARCHAR(40),
    "DOGCondicion2" VARCHAR(40),
    "DOGCondicion3" VARCHAR(40),
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "dispatch_order_g_pkey" PRIMARY KEY ("DOGId")
);

-- CreateTable
CREATE TABLE "dispatch_order_u" (
    "DOUId" SERIAL NOT NULL,
    "DOUorganizationId" TEXT NOT NULL,
    "DOUDispatchOrderGId" INTEGER NOT NULL,
    "DOUInvcaruniId" INTEGER NOT NULL,
    "DOUNro" INTEGER NOT NULL,
    "DOUCantidad" INTEGER NOT NULL,
    "DOUDescuento" INTEGER NOT NULL,
    "DOUVrNeto" INTEGER NOT NULL,
    "DOUVrBruto" INTEGER NOT NULL,
    "DOUDetalle" TEXT NOT NULL,
    "DOUTieneImpuesto" BOOLEAN NOT NULL DEFAULT false,
    "DOUReservado" BOOLEAN NOT NULL DEFAULT false,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "dispatch_order_u_pkey" PRIMARY KEY ("DOUId")
);

-- CreateIndex
CREATE INDEX "dispatch_order_g_DOGPago_idx" ON "dispatch_order_g"("DOGPago");

-- CreateIndex
CREATE INDEX "dispatch_order_g_DOGEstado_idx" ON "dispatch_order_g"("DOGEstado");

-- CreateIndex
CREATE INDEX "dispatch_order_g_DOGorganizationId_DOGEstado_idx" ON "dispatch_order_g"("DOGorganizationId", "DOGEstado");

-- CreateIndex
CREATE UNIQUE INDEX "dispatch_order_g_DOGorganizationId_DOGOrgSecuencia_key" ON "dispatch_order_g"("DOGorganizationId", "DOGOrgSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "facturag_FGDispatchOrderGId_key" ON "facturag"("FGDispatchOrderGId");

-- AddForeignKey
ALTER TABLE "dispatch_order_g" ADD CONSTRAINT "dispatch_order_g_DOGorganizationId_fkey" FOREIGN KEY ("DOGorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_g" ADD CONSTRAINT "dispatch_order_g_DOGClienteId_fkey" FOREIGN KEY ("DOGClienteId") REFERENCES "cltemae"("CId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_g" ADD CONSTRAINT "dispatch_order_g_DOGVendedorId_fkey" FOREIGN KEY ("DOGVendedorId") REFERENCES "vendedores"("VId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_g" ADD CONSTRAINT "dispatch_order_g_DOGCiudadId_fkey" FOREIGN KEY ("DOGCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUorganizationId_fkey" FOREIGN KEY ("DOUorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUDispatchOrderGId_fkey" FOREIGN KEY ("DOUDispatchOrderGId") REFERENCES "dispatch_order_g"("DOGId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUInvcaruniId_fkey" FOREIGN KEY ("DOUInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturag" ADD CONSTRAINT "facturag_FGDispatchOrderGId_fkey" FOREIGN KEY ("FGDispatchOrderGId") REFERENCES "dispatch_order_g"("DOGId") ON DELETE SET NULL ON UPDATE CASCADE;
