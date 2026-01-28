/*
  Warnings:

  - You are about to drop the column `FGCiudad` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGComprador` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGDireccion` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGFechaEntrega` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGNitCedula` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGOrdenCompra` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGPedido` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGPedidoId` on the `facturag` table. All the data in the column will be lost.
  - Added the required column `FGCiudadEntrega` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGDireccionEntrega` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGFechaCreado` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGFechaDespacho` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGFechaEmision` to the `facturag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FGFechaFacturacion` to the `facturag` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "EstadoFactura" AS ENUM ('DRAFT', 'EMITTED');

-- AlterTable
ALTER TABLE "facturag" DROP COLUMN "FGCiudad",
DROP COLUMN "FGComprador",
DROP COLUMN "FGDireccion",
DROP COLUMN "FGFechaEntrega",
DROP COLUMN "FGNitCedula",
DROP COLUMN "FGOrdenCompra",
DROP COLUMN "FGPedido",
DROP COLUMN "FGPedidoId",
ADD COLUMN     "FGCiudadEntrega" VARCHAR(12) NOT NULL,
ADD COLUMN     "FGDireccionEntrega" VARCHAR(50) NOT NULL,
ADD COLUMN     "FGEstado" "EstadoFactura" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "FGFechaCreado" DATE NOT NULL,
ADD COLUMN     "FGFechaDespacho" DATE NOT NULL,
ADD COLUMN     "FGFechaEmision" DATE NOT NULL,
ADD COLUMN     "FGFechaFacturacion" DATE NOT NULL,
ADD COLUMN     "FGPurchaseOrderId" INTEGER,
ALTER COLUMN "FGTelefono1" SET DATA TYPE TEXT,
ALTER COLUMN "FGTelefono2" SET DATA TYPE TEXT;

-- CreateIndex
CREATE INDEX "facturag_FGEstado_idx" ON "facturag"("FGEstado");

-- CreateIndex
CREATE INDEX "facturag_FGOrganizacionId_FGEstado_idx" ON "facturag"("FGOrganizacionId", "FGEstado");
