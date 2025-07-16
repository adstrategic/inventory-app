/*
  Warnings:

  - You are about to drop the column `keycloakId` on the `organizaciones` table. All the data in the column will be lost.
  - Made the column `nombre` on table `organizaciones` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "organizaciones_keycloakId_idx";

-- DropIndex
DROP INDEX "organizaciones_keycloakId_key";

-- AlterTable
ALTER TABLE "organizaciones" DROP COLUMN "keycloakId",
ALTER COLUMN "nombre" SET NOT NULL,
ALTER COLUMN "nombre" SET DATA TYPE TEXT;
