/*
  Warnings:

  - You are about to drop the column `FGNitCliente` on the `facturag` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "facturag_FGNitCliente_idx";

-- AlterTable
ALTER TABLE "cltemae" ALTER COLUMN "CTelefono1" SET DATA TYPE TEXT,
ALTER COLUMN "CTelefono2" DROP NOT NULL,
ALTER COLUMN "CTelefono2" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "facturag" DROP COLUMN "FGNitCliente";
