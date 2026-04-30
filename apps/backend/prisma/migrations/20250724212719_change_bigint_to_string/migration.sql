/*
  Warnings:

  - The primary key for the `FACTURAG` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `FACTURAG` table. All the data in the column will be lost.
  - You are about to alter the column `MPNro` on the `MPROVED` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `VarChar(13)`.
  - The primary key for the `PCLTEG` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `PCLTEG` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_pedidoId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_facturaId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_pedidoId_fkey";

-- DropIndex
DROP INDEX "FACTURAG_FGNro_organizationId_key";

-- DropIndex
DROP INDEX "PCLTEG_PGNro_organizationId_key";

-- AlterTable
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "FACTURAG_pkey" PRIMARY KEY ("FGNro", "organizationId");

-- AlterTable
ALTER TABLE "MPROVED" ALTER COLUMN "MPNro" SET DATA TYPE VARCHAR(13);

-- AlterTable
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "PCLTEG_pkey" PRIMARY KEY ("PGNro", "organizationId");

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_PUNroPedido_organizationId_fkey" FOREIGN KEY ("PUNroPedido", "organizationId") REFERENCES "PCLTEG"("PGNro", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_FUNro_organizationId_fkey" FOREIGN KEY ("FUNro", "organizationId") REFERENCES "FACTURAG"("FGNro", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;
