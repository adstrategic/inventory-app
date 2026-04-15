/*
  Warnings:

  - You are about to drop the column `VApellido` on the `vendedores` table. All the data in the column will be lost.
  - You are about to drop the column `VDni` on the `vendedores` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[VNitCedula,VorganizationId]` on the table `vendedores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `VNitCedula` to the `vendedores` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "vendedores_VDni_VorganizationId_key";

-- AlterTable
ALTER TABLE "vendedores" DROP COLUMN "VApellido",
DROP COLUMN "VDni",
ADD COLUMN     "VNitCedula" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "vendedores_VNitCedula_VorganizationId_key" ON "vendedores"("VNitCedula", "VorganizationId");
