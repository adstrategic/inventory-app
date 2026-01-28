/*
  Warnings:

  - You are about to drop the `facturam` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `FGSaldo` to the `facturag` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "facturam" DROP CONSTRAINT "facturam_MCFacturaId_fkey";

-- DropForeignKey
ALTER TABLE "facturam" DROP CONSTRAINT "facturam_MCInvcaruniId_fkey";

-- DropForeignKey
ALTER TABLE "facturam" DROP CONSTRAINT "facturam_MCOrganizacionId_fkey";

-- DropForeignKey
ALTER TABLE "facturam" DROP CONSTRAINT "facturam_MCTipoMovimientoId_fkey";

-- AlterTable
ALTER TABLE "facturag" ADD COLUMN     "FGSaldo" INTEGER NOT NULL;

-- DropTable
DROP TABLE "facturam";

-- CreateTable
CREATE TABLE "mov_cxc" (
    "MCId" SERIAL NOT NULL,
    "MCOrganizacionId" TEXT NOT NULL,
    "MCFacturaId" INTEGER NOT NULL,
    "MCTipoMovimientoId" INTEGER NOT NULL,
    "MCNro" INTEGER NOT NULL,
    "MCNroDocumento" INTEGER NOT NULL,
    "MCDescripcion" TEXT NOT NULL,
    "MCValor" INTEGER NOT NULL,
    "MCTipoPago" "TipoPago" NOT NULL,
    "MCFechaPago" DATE,
    "MCSecuencia" INTEGER NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "mov_cxc_pkey" PRIMARY KEY ("MCId")
);

-- CreateIndex
CREATE UNIQUE INDEX "mov_cxc_MCOrganizacionId_MCFacturaId_MCSecuencia_key" ON "mov_cxc"("MCOrganizacionId", "MCFacturaId", "MCSecuencia");

-- AddForeignKey
ALTER TABLE "mov_cxc" ADD CONSTRAINT "mov_cxc_MCOrganizacionId_fkey" FOREIGN KEY ("MCOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mov_cxc" ADD CONSTRAINT "mov_cxc_MCFacturaId_fkey" FOREIGN KEY ("MCFacturaId") REFERENCES "facturag"("FGId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mov_cxc" ADD CONSTRAINT "mov_cxc_MCTipoMovimientoId_fkey" FOREIGN KEY ("MCTipoMovimientoId") REFERENCES "tmovkar"("TId") ON DELETE RESTRICT ON UPDATE CASCADE;
