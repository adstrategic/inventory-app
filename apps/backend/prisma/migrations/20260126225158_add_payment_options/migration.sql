-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TipoPago" ADD VALUE 'WALLET';
ALTER TYPE "TipoPago" ADD VALUE 'CREDIT_CARD';
ALTER TYPE "TipoPago" ADD VALUE 'TRANSFER';
ALTER TYPE "TipoPago" ADD VALUE 'CHECK';

-- CreateTable
CREATE TABLE "wallet_payments" (
    "WPId" SERIAL NOT NULL,
    "WPMovCXCId" INTEGER NOT NULL,
    "WPorganizationId" TEXT NOT NULL,
    "WPBanco" VARCHAR(100) NOT NULL,
    "WPNombreWallet" VARCHAR(100) NOT NULL,
    "WPTelefonoOClave" VARCHAR(50) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "wallet_payments_pkey" PRIMARY KEY ("WPId")
);

-- CreateTable
CREATE TABLE "credit_card_payments" (
    "CCPId" SERIAL NOT NULL,
    "CCPMovCXCId" INTEGER NOT NULL,
    "CCPorganizationId" TEXT NOT NULL,
    "CCPBanco" VARCHAR(100) NOT NULL,
    "CCPMarca" VARCHAR(50) NOT NULL,
    "CCPUltimos4Digitos" VARCHAR(4) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "credit_card_payments_pkey" PRIMARY KEY ("CCPId")
);

-- CreateTable
CREATE TABLE "transfer_payments" (
    "TPId" SERIAL NOT NULL,
    "TPMovCXCId" INTEGER NOT NULL,
    "TPorganizationId" TEXT NOT NULL,
    "TPBanco" VARCHAR(100) NOT NULL,
    "TPDeposito" VARCHAR(50) NOT NULL,
    "TPTipoCuenta" VARCHAR(50) NOT NULL,
    "TPNumeroCuenta" VARCHAR(50) NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "transfer_payments_pkey" PRIMARY KEY ("TPId")
);

-- CreateTable
CREATE TABLE "check_payments" (
    "CHPId" SERIAL NOT NULL,
    "CHPMovCXCId" INTEGER NOT NULL,
    "CHPorganizationId" TEXT NOT NULL,
    "CHPBanco" VARCHAR(100) NOT NULL,
    "CHPNumeroCheque" VARCHAR(50) NOT NULL,
    "CHPFechaCheque" DATE NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "check_payments_pkey" PRIMARY KEY ("CHPId")
);

-- CreateIndex
CREATE UNIQUE INDEX "wallet_payments_WPMovCXCId_key" ON "wallet_payments"("WPMovCXCId");

-- CreateIndex
CREATE UNIQUE INDEX "credit_card_payments_CCPMovCXCId_key" ON "credit_card_payments"("CCPMovCXCId");

-- CreateIndex
CREATE UNIQUE INDEX "transfer_payments_TPMovCXCId_key" ON "transfer_payments"("TPMovCXCId");

-- CreateIndex
CREATE UNIQUE INDEX "check_payments_CHPMovCXCId_key" ON "check_payments"("CHPMovCXCId");

-- AddForeignKey
ALTER TABLE "wallet_payments" ADD CONSTRAINT "wallet_payments_WPMovCXCId_fkey" FOREIGN KEY ("WPMovCXCId") REFERENCES "mov_cxc"("MCId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_payments" ADD CONSTRAINT "wallet_payments_WPorganizationId_fkey" FOREIGN KEY ("WPorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_card_payments" ADD CONSTRAINT "credit_card_payments_CCPMovCXCId_fkey" FOREIGN KEY ("CCPMovCXCId") REFERENCES "mov_cxc"("MCId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_card_payments" ADD CONSTRAINT "credit_card_payments_CCPorganizationId_fkey" FOREIGN KEY ("CCPorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transfer_payments" ADD CONSTRAINT "transfer_payments_TPMovCXCId_fkey" FOREIGN KEY ("TPMovCXCId") REFERENCES "mov_cxc"("MCId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transfer_payments" ADD CONSTRAINT "transfer_payments_TPorganizationId_fkey" FOREIGN KEY ("TPorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_payments" ADD CONSTRAINT "check_payments_CHPMovCXCId_fkey" FOREIGN KEY ("CHPMovCXCId") REFERENCES "mov_cxc"("MCId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_payments" ADD CONSTRAINT "check_payments_CHPorganizationId_fkey" FOREIGN KEY ("CHPorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
