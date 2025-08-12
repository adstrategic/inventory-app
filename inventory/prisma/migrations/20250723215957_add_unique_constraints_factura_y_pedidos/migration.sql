/*
  Warnings:

  - The primary key for the `FACTURAG` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `FACTURAU` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `PCLTEG` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `PCLTEU` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `pedidoG` on the `PCLTEU` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[FGNro,organizacionId]` on the table `FACTURAG` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[PGNro,organizacionId]` on the table `PCLTEG` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `facturaId` to the `FACTURAU` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pedidoId` to the `PCLTEU` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_FGNro_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_FUNro_organizacionId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_PUNroPedido_organizacionId_fkey";

-- DropIndex
DROP INDEX "PCLTEU_pedidoG_PUSecuencia_key";

-- AlterTable
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_pkey",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "FACTURAG_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "FACTURAU" DROP CONSTRAINT "FACTURAU_pkey",
ADD COLUMN     "facturaId" INTEGER NOT NULL,
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "FACTURAU_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "MPROVED" ALTER COLUMN "MPNro" SET DATA TYPE BIGINT;

-- AlterTable
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_pkey",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "PCLTEG_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "PCLTEU" DROP CONSTRAINT "PCLTEU_pkey",
DROP COLUMN "pedidoG",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD COLUMN     "pedidoId" INTEGER NOT NULL,
ALTER COLUMN "PUSecuencia" SET DATA TYPE INTEGER,
ADD CONSTRAINT "PCLTEU_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE UNIQUE INDEX "FACTURAG_FGNro_organizacionId_key" ON "FACTURAG"("FGNro", "organizacionId");

-- CreateIndex
CREATE UNIQUE INDEX "PCLTEG_PGNro_organizacionId_key" ON "PCLTEG"("PGNro", "organizacionId");

-- AddForeignKey
ALTER TABLE "PCLTEU" ADD CONSTRAINT "PCLTEU_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "PCLTEG"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAU" ADD CONSTRAINT "FACTURAU_facturaId_fkey" FOREIGN KEY ("facturaId") REFERENCES "FACTURAG"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "PCLTEG"("id") ON DELETE SET NULL ON UPDATE CASCADE;
