/*
  Warnings:

  - A unique constraint covering the columns `[MPCorreo,organizationId]` on the table `MPROVED` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "MPROVED_MPCorreo_key";

-- DropIndex
DROP INDEX "paises_codigo_key";

-- DropIndex
DROP INDEX "paises_nombre_codigo_key";

-- CreateIndex
CREATE UNIQUE INDEX "MPROVED_MPCorreo_organizationId_key" ON "MPROVED"("MPCorreo", "organizationId");
