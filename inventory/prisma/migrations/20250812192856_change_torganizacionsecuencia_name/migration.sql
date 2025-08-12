/*
  Warnings:

  - You are about to drop the column `TPOrgSecuencia` on the `tmovkar` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[TOrganizacionId,TOrgSecuencia]` on the table `tmovkar` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `TOrgSecuencia` to the `tmovkar` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "tmovkar_TOrganizacionId_TPOrgSecuencia_key";

-- AlterTable
ALTER TABLE "tmovkar" DROP COLUMN "TPOrgSecuencia",
ADD COLUMN     "TOrgSecuencia" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "tmovkar_TOrganizacionId_TOrgSecuencia_key" ON "tmovkar"("TOrganizacionId", "TOrgSecuencia");
