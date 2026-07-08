-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "business"."TipoPropositoMovkar" ADD VALUE 'ABONO_CXP';
ALTER TYPE "business"."TipoPropositoMovkar" ADD VALUE 'NOTA_CREDITO_CXP';
ALTER TYPE "business"."TipoPropositoMovkar" ADD VALUE 'NOTA_DEBITO_CXP';

-- AlterTable
ALTER TABLE "business"."payable_invoice_g" ADD COLUMN     "PIGFechaPago" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "business"."mov_cxp" (
    "MCPId" SERIAL NOT NULL,
    "MCPOrganizationId" TEXT NOT NULL,
    "MCPPayableInvoiceId" INTEGER NOT NULL,
    "MCPTipoMovimientoId" INTEGER NOT NULL,
    "MCPNro" INTEGER NOT NULL,
    "MCPNroDocumento" TEXT NOT NULL,
    "MCPDescripcion" TEXT NOT NULL,
    "MCPValor" DECIMAL(9,2) NOT NULL,
    "MCPTipoPago" "business"."TipoPago" NOT NULL,
    "MCPFecha" TIMESTAMP(3) NOT NULL,
    "MCPSecuencia" INTEGER NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "mov_cxp_pkey" PRIMARY KEY ("MCPId")
);

-- CreateTable
CREATE TABLE "business"."wallet_payments_cxp" (
    "WPId" SERIAL NOT NULL,
    "WPMovCXPId" INTEGER NOT NULL,
    "WPOrganizationId" TEXT NOT NULL,
    "WPBancoId" INTEGER NOT NULL,
    "WPNombreWallet" VARCHAR(100) NOT NULL,
    "WPTelefonoOClave" VARCHAR(50) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "wallet_payments_cxp_pkey" PRIMARY KEY ("WPId")
);

-- CreateTable
CREATE TABLE "business"."credit_card_payments_cxp" (
    "CCPId" SERIAL NOT NULL,
    "CCPMovCXPId" INTEGER NOT NULL,
    "CCPOrganizationId" TEXT NOT NULL,
    "CCPBancoId" INTEGER NOT NULL,
    "CCPMarca" VARCHAR(50) NOT NULL,
    "CCPUltimos4Digitos" VARCHAR(4) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "credit_card_payments_cxp_pkey" PRIMARY KEY ("CCPId")
);

-- CreateTable
CREATE TABLE "business"."transfer_payments_cxp" (
    "TPId" SERIAL NOT NULL,
    "TPMovCXPId" INTEGER NOT NULL,
    "TPOrganizationId" TEXT NOT NULL,
    "TPBancoId" INTEGER NOT NULL,
    "TPTipoCuenta" VARCHAR(50) NOT NULL,
    "TPNumeroCuenta" VARCHAR(50) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "transfer_payments_cxp_pkey" PRIMARY KEY ("TPId")
);

-- CreateTable
CREATE TABLE "business"."check_payments_cxp" (
    "CHPId" SERIAL NOT NULL,
    "CHPMovCXPId" INTEGER NOT NULL,
    "CHPOrganizationId" TEXT NOT NULL,
    "CHPBancoId" INTEGER NOT NULL,
    "CHPNumeroCheque" VARCHAR(50) NOT NULL,
    "CHPFechaCheque" TIMESTAMP(3) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "check_payments_cxp_pkey" PRIMARY KEY ("CHPId")
);

-- CreateIndex
CREATE INDEX "mov_cxp_MCPPayableInvoiceId_idx" ON "business"."mov_cxp"("MCPPayableInvoiceId");

-- CreateIndex
CREATE UNIQUE INDEX "mov_cxp_MCPOrganizationId_MCPPayableInvoiceId_MCPSecuencia_key" ON "business"."mov_cxp"("MCPOrganizationId", "MCPPayableInvoiceId", "MCPSecuencia");

-- CreateIndex
CREATE UNIQUE INDEX "wallet_payments_cxp_WPMovCXPId_key" ON "business"."wallet_payments_cxp"("WPMovCXPId");

-- CreateIndex
CREATE UNIQUE INDEX "credit_card_payments_cxp_CCPMovCXPId_key" ON "business"."credit_card_payments_cxp"("CCPMovCXPId");

-- CreateIndex
CREATE UNIQUE INDEX "transfer_payments_cxp_TPMovCXPId_key" ON "business"."transfer_payments_cxp"("TPMovCXPId");

-- CreateIndex
CREATE UNIQUE INDEX "check_payments_cxp_CHPMovCXPId_key" ON "business"."check_payments_cxp"("CHPMovCXPId");

-- AddForeignKey
ALTER TABLE "business"."mov_cxp" ADD CONSTRAINT "mov_cxp_MCPOrganizationId_fkey" FOREIGN KEY ("MCPOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."mov_cxp" ADD CONSTRAINT "mov_cxp_MCPPayableInvoiceId_fkey" FOREIGN KEY ("MCPPayableInvoiceId") REFERENCES "business"."payable_invoice_g"("PIGId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."mov_cxp" ADD CONSTRAINT "mov_cxp_MCPTipoMovimientoId_fkey" FOREIGN KEY ("MCPTipoMovimientoId") REFERENCES "business"."tmovkar"("TId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."wallet_payments_cxp" ADD CONSTRAINT "wallet_payments_cxp_WPMovCXPId_fkey" FOREIGN KEY ("WPMovCXPId") REFERENCES "business"."mov_cxp"("MCPId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."wallet_payments_cxp" ADD CONSTRAINT "wallet_payments_cxp_WPOrganizationId_fkey" FOREIGN KEY ("WPOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."wallet_payments_cxp" ADD CONSTRAINT "wallet_payments_cxp_WPBancoId_fkey" FOREIGN KEY ("WPBancoId") REFERENCES "business"."banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."credit_card_payments_cxp" ADD CONSTRAINT "credit_card_payments_cxp_CCPMovCXPId_fkey" FOREIGN KEY ("CCPMovCXPId") REFERENCES "business"."mov_cxp"("MCPId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."credit_card_payments_cxp" ADD CONSTRAINT "credit_card_payments_cxp_CCPOrganizationId_fkey" FOREIGN KEY ("CCPOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."credit_card_payments_cxp" ADD CONSTRAINT "credit_card_payments_cxp_CCPBancoId_fkey" FOREIGN KEY ("CCPBancoId") REFERENCES "business"."banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."transfer_payments_cxp" ADD CONSTRAINT "transfer_payments_cxp_TPMovCXPId_fkey" FOREIGN KEY ("TPMovCXPId") REFERENCES "business"."mov_cxp"("MCPId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."transfer_payments_cxp" ADD CONSTRAINT "transfer_payments_cxp_TPOrganizationId_fkey" FOREIGN KEY ("TPOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."transfer_payments_cxp" ADD CONSTRAINT "transfer_payments_cxp_TPBancoId_fkey" FOREIGN KEY ("TPBancoId") REFERENCES "business"."banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."check_payments_cxp" ADD CONSTRAINT "check_payments_cxp_CHPMovCXPId_fkey" FOREIGN KEY ("CHPMovCXPId") REFERENCES "business"."mov_cxp"("MCPId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."check_payments_cxp" ADD CONSTRAINT "check_payments_cxp_CHPOrganizationId_fkey" FOREIGN KEY ("CHPOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."check_payments_cxp" ADD CONSTRAINT "check_payments_cxp_CHPBancoId_fkey" FOREIGN KEY ("CHPBancoId") REFERENCES "business"."banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;
