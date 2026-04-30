/*
  Warnings:

  - You are about to drop the column `FGCiudadEntrega` on the `facturag` table. All the data in the column will be lost.
  - Added the required column `FGCiudadId` to the `facturag` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "facturag" DROP COLUMN "FGCiudadEntrega",
ADD COLUMN     "FGCiudadId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "facturag" ADD CONSTRAINT "facturag_FGCiudadId_fkey" FOREIGN KEY ("FGCiudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
