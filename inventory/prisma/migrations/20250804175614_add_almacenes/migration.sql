/*
  Warnings:

  - Added the required column `almacenId` to the `MOVKAR` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "KARDEX" ADD COLUMN     "almacenId" INTEGER;

-- AlterTable
ALTER TABLE "MOVKAR" ADD COLUMN     "almacenId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "almacenes" (
    "id" SERIAL NOT NULL,
    "organizationId" TEXT NOT NULL,
    "ciudadId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "responsable" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "cuentaContable" TEXT NOT NULL,

    CONSTRAINT "almacenes_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "almacenes" ADD CONSTRAINT "almacenes_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "almacenes" ADD CONSTRAINT "almacenes_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARDEX" ADD CONSTRAINT "KARDEX_almacenId_fkey" FOREIGN KEY ("almacenId") REFERENCES "almacenes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_almacenId_fkey" FOREIGN KEY ("almacenId") REFERENCES "almacenes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
