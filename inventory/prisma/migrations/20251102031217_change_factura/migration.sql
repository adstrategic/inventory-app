/*
  Warnings:

  - The primary key for the `facturag` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Added the required column `FGCorreo1` to the `facturag` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "facturau" DROP CONSTRAINT "facturau_FUNro_FUOrganizacionId_fkey";

-- AlterTable
ALTER TABLE "facturag" DROP CONSTRAINT "facturag_pkey",
ADD COLUMN     "FGCorreo1" TEXT NOT NULL,
ADD COLUMN     "FGCorreo2" TEXT,
ADD COLUMN     "FGId" SERIAL NOT NULL,
ALTER COLUMN "FGTelefono2" DROP NOT NULL,
ALTER COLUMN "FGFechaVencimiento" DROP NOT NULL,
ALTER COLUMN "FGCondicion1" DROP NOT NULL,
ALTER COLUMN "FGCondicion2" DROP NOT NULL,
ALTER COLUMN "FGCondicion3" DROP NOT NULL,
ALTER COLUMN "FGFechaDespacho" DROP NOT NULL,
ALTER COLUMN "FGFechaEmision" DROP NOT NULL,
ALTER COLUMN "FGFechaFacturacion" DROP NOT NULL,
ADD CONSTRAINT "facturag_pkey" PRIMARY KEY ("FGId");

-- AlterTable
ALTER TABLE "facturau" ADD COLUMN     "FUReservado" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "facturau" ADD CONSTRAINT "facturau_FUFacturaId_fkey" FOREIGN KEY ("FUFacturaId") REFERENCES "facturag"("FGId") ON DELETE RESTRICT ON UPDATE CASCADE;
