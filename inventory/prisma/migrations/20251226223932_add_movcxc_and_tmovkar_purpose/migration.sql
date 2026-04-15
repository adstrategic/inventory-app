-- CreateEnum
CREATE TYPE "TipoPropositoMovkar" AS ENUM ('DISPATCH_ORDER', 'DISPATCH_ORDER_DEVOLUCION', 'FACTURA_DEVOLUCION', 'NOTA_CREDITO', 'NOTA_DEBITO', 'ABONO');

-- AlterTable
ALTER TABLE "tmovkar" ADD COLUMN     "TProposito" "TipoPropositoMovkar";

-- CreateTable
CREATE TABLE "facturam" (
    "MCId" SERIAL NOT NULL,
    "MCorganizationId" TEXT NOT NULL,
    "MCFacturaId" INTEGER NOT NULL,
    "MCInvcaruniId" INTEGER NOT NULL,
    "MCTipoMovimientoId" INTEGER NOT NULL,
    "MCNro" INTEGER NOT NULL,
    "MCNroDocumento" INTEGER NOT NULL,
    "MCDescripcion" TEXT NOT NULL,
    "MCValor" INTEGER NOT NULL,
    "MCTipoPago" "TipoPago" NOT NULL,
    "creadoOModificado" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "facturam_pkey" PRIMARY KEY ("MCId")
);

-- AddForeignKey
ALTER TABLE "facturam" ADD CONSTRAINT "facturam_MCorganizationId_fkey" FOREIGN KEY ("MCorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturam" ADD CONSTRAINT "facturam_MCFacturaId_fkey" FOREIGN KEY ("MCFacturaId") REFERENCES "facturag"("FGId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturam" ADD CONSTRAINT "facturam_MCInvcaruniId_fkey" FOREIGN KEY ("MCInvcaruniId") REFERENCES "invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facturam" ADD CONSTRAINT "facturam_MCTipoMovimientoId_fkey" FOREIGN KEY ("MCTipoMovimientoId") REFERENCES "tmovkar"("TId") ON DELETE RESTRICT ON UPDATE CASCADE;
