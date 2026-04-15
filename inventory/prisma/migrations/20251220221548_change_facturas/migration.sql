/*
  Warnings:

  - The values [CANCELLED] on the enum `EstadoFactura` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `FGTipo` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the column `FGZona` on the `facturag` table. All the data in the column will be lost.
  - You are about to drop the `dispatch_order_documents` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `FGVendedorId` on table `facturag` required. This step will fail if there are existing NULL values in that column.
  - Made the column `FGFechaVencimiento` on table `facturag` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `FULote` to the `facturau` table without a default value. This is not possible if the table is not empty.
  - Added the required column `FUVrUnitario` to the `facturau` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EstadoFactura_new" AS ENUM ('ACTIVE', 'PAID', 'OVERDUE', 'ANULATED');
ALTER TABLE "public"."facturag" ALTER COLUMN "FGEstado" DROP DEFAULT;
ALTER TABLE "facturag" ALTER COLUMN "FGEstado" TYPE "EstadoFactura_new" USING ("FGEstado"::text::"EstadoFactura_new");
ALTER TYPE "EstadoFactura" RENAME TO "EstadoFactura_old";
ALTER TYPE "EstadoFactura_new" RENAME TO "EstadoFactura";
DROP TYPE "public"."EstadoFactura_old";
ALTER TABLE "facturag" ALTER COLUMN "FGEstado" SET DEFAULT 'ACTIVE';
COMMIT;

-- DropForeignKey
ALTER TABLE "dispatch_order_documents" DROP CONSTRAINT "dispatch_order_documents_DODDispatchOrderGId_fkey";

-- DropForeignKey
ALTER TABLE "dispatch_order_documents" DROP CONSTRAINT "dispatch_order_documents_DODorganizationId_fkey";

-- DropForeignKey
ALTER TABLE "facturag" DROP CONSTRAINT "facturag_FGVendedorId_fkey";

-- AlterTable
ALTER TABLE "facturag" DROP COLUMN "FGTipo",
DROP COLUMN "FGZona",
ADD COLUMN     "FGFacturaDeSaldo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "FGPurchaseOrder" TEXT,
ALTER COLUMN "FGVendedorId" SET NOT NULL,
ALTER COLUMN "FGFechaVencimiento" SET NOT NULL;

-- AlterTable
ALTER TABLE "facturau" ADD COLUMN     "FULote" INTEGER NOT NULL,
ADD COLUMN     "FUVrUnitario" INTEGER NOT NULL;

-- DropTable
DROP TABLE "dispatch_order_documents";

-- AddForeignKey
ALTER TABLE "facturag" ADD CONSTRAINT "facturag_FGVendedorId_fkey" FOREIGN KEY ("FGVendedorId") REFERENCES "vendedores"("VId") ON DELETE RESTRICT ON UPDATE CASCADE;
