/*
  Warnings:

  - A unique constraint covering the columns `[nombre]` on the table `ciudades` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nombre]` on the table `estados` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nombre]` on the table `paises` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `organizacionId` to the `ciudades` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `estados` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizacionId` to the `paises` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ciudades" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "estados" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "paises" ADD COLUMN     "organizacionId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ciudades_nombre_key" ON "ciudades"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "estados_nombre_key" ON "estados"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "paises_nombre_key" ON "paises"("nombre");

-- AddForeignKey
ALTER TABLE "paises" ADD CONSTRAINT "paises_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estados" ADD CONSTRAINT "estados_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ciudades" ADD CONSTRAINT "ciudades_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
