/*
  Warnings:

  - You are about to drop the column `createdAt` on the `ciudades` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `ciudades` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `estados` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `estados` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `paises` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `paises` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nombre,estadoId]` on the table `ciudades` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nombre,paisId]` on the table `estados` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[codigo]` on the table `paises` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nombre,codigo]` on the table `paises` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `organizationId` to the `acumulados_ciudad` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `acumulados_estado` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `acumulados_pais` table without a default value. This is not possible if the table is not empty.
  - Added the required column `codigo` to the `paises` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ciudades" DROP CONSTRAINT "ciudades_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "estados" DROP CONSTRAINT "estados_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "paises" DROP CONSTRAINT "paises_organizationId_fkey";

-- DropIndex
DROP INDEX "ciudades_nombre_key";

-- DropIndex
DROP INDEX "estados_nombre_key";

-- DropIndex
DROP INDEX "paises_nombre_key";

-- AlterTable
ALTER TABLE "acumulados_ciudad" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "acumulados_estado" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "acumulados_pais" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ciudades" DROP COLUMN "createdAt",
DROP COLUMN "organizationId",
ALTER COLUMN "nombre" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "estados" DROP COLUMN "createdAt",
DROP COLUMN "organizationId",
ALTER COLUMN "nombre" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "paises" DROP COLUMN "createdAt",
DROP COLUMN "organizationId",
ADD COLUMN     "codigo" TEXT NOT NULL,
ALTER COLUMN "nombre" SET DATA TYPE TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ciudades_nombre_estadoId_key" ON "ciudades"("nombre", "estadoId");

-- CreateIndex
CREATE UNIQUE INDEX "estados_nombre_paisId_key" ON "estados"("nombre", "paisId");

-- CreateIndex
CREATE UNIQUE INDEX "paises_codigo_key" ON "paises"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "paises_nombre_codigo_key" ON "paises"("nombre", "codigo");

-- AddForeignKey
ALTER TABLE "acumulados_pais" ADD CONSTRAINT "acumulados_pais_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acumulados_estado" ADD CONSTRAINT "acumulados_estado_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acumulados_ciudad" ADD CONSTRAINT "acumulados_ciudad_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
