/*
  Warnings:

  - You are about to drop the column `CHPBanco` on the `check_payments` table. All the data in the column will be lost.
  - You are about to drop the column `CCPBanco` on the `credit_card_payments` table. All the data in the column will be lost.
  - You are about to drop the column `TPBanco` on the `transfer_payments` table. All the data in the column will be lost.
  - You are about to drop the column `WPBanco` on the `wallet_payments` table. All the data in the column will be lost.
  - Added the required column `CHPBancoId` to the `check_payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `CCPBancoId` to the `credit_card_payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `TPBancoId` to the `transfer_payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `WPBancoId` to the `wallet_payments` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "check_payments" DROP COLUMN "CHPBanco",
ADD COLUMN     "CHPBancoId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "credit_card_payments" DROP COLUMN "CCPBanco",
ADD COLUMN     "CCPBancoId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "transfer_payments" DROP COLUMN "TPBanco",
ADD COLUMN     "TPBancoId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "wallet_payments" DROP COLUMN "WPBanco",
ADD COLUMN     "WPBancoId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "banks" (
    "BId" SERIAL NOT NULL,
    "BorganizationId" TEXT NOT NULL,
    "BNombre" TEXT NOT NULL,
    "BOrgSecuencia" INTEGER NOT NULL,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "banks_pkey" PRIMARY KEY ("BId")
);

-- CreateIndex
CREATE UNIQUE INDEX "banks_BorganizationId_BNombre_key" ON "banks"("BorganizationId", "BNombre");

-- CreateIndex
CREATE UNIQUE INDEX "banks_BorganizationId_BOrgSecuencia_key" ON "banks"("BorganizationId", "BOrgSecuencia");

-- AddForeignKey
ALTER TABLE "banks" ADD CONSTRAINT "banks_BorganizationId_fkey" FOREIGN KEY ("BorganizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_payments" ADD CONSTRAINT "wallet_payments_WPBancoId_fkey" FOREIGN KEY ("WPBancoId") REFERENCES "banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_card_payments" ADD CONSTRAINT "credit_card_payments_CCPBancoId_fkey" FOREIGN KEY ("CCPBancoId") REFERENCES "banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transfer_payments" ADD CONSTRAINT "transfer_payments_TPBancoId_fkey" FOREIGN KEY ("TPBancoId") REFERENCES "banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_payments" ADD CONSTRAINT "check_payments_CHPBancoId_fkey" FOREIGN KEY ("CHPBancoId") REFERENCES "banks"("BId") ON DELETE RESTRICT ON UPDATE CASCADE;
