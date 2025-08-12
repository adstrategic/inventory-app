/*
  Warnings:

  - The primary key for the `tmovkar` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `TMId` on the `tmovkar` table. All the data in the column will be lost.
  - You are about to drop the column `TMOrganizacionId` on the `tmovkar` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[TOrganizacionId,TPOrgSecuencia]` on the table `tmovkar` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `TOrganizacionId` to the `tmovkar` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "movkar" DROP CONSTRAINT "movkar_MVTipoMovimientoId_fkey";

-- DropForeignKey
ALTER TABLE "tmovkar" DROP CONSTRAINT "tmovkar_TMOrganizacionId_fkey";

-- DropIndex
DROP INDEX "tmovkar_TMOrganizacionId_TPOrgSecuencia_key";

-- AlterTable
ALTER TABLE "tmovkar" DROP CONSTRAINT "tmovkar_pkey",
DROP COLUMN "TMId",
DROP COLUMN "TMOrganizacionId",
ADD COLUMN     "TId" SERIAL NOT NULL,
ADD COLUMN     "TOrganizacionId" TEXT NOT NULL,
ADD CONSTRAINT "tmovkar_pkey" PRIMARY KEY ("TId");

-- CreateIndex
CREATE UNIQUE INDEX "tmovkar_TOrganizacionId_TPOrgSecuencia_key" ON "tmovkar"("TOrganizacionId", "TPOrgSecuencia");

-- AddForeignKey
ALTER TABLE "movkar" ADD CONSTRAINT "movkar_MVTipoMovimientoId_fkey" FOREIGN KEY ("MVTipoMovimientoId") REFERENCES "tmovkar"("TId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tmovkar" ADD CONSTRAINT "tmovkar_TOrganizacionId_fkey" FOREIGN KEY ("TOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
