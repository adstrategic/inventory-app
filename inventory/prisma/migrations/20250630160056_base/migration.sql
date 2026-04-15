/*
  Warnings:

  - The primary key for the `organizaciones` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE "CLTEMAE" DROP CONSTRAINT "CLTEMAE_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "FACTURAG" DROP CONSTRAINT "FACTURAG_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "INVCARUNI" DROP CONSTRAINT "INVCARUNI_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "KARDEX" DROP CONSTRAINT "KARDEX_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "KARREV" DROP CONSTRAINT "KARREV_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "MOVKAR" DROP CONSTRAINT "MOVKAR_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "MPROVED" DROP CONSTRAINT "MPROVED_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "PCLTEG" DROP CONSTRAINT "PCLTEG_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "TMOVKAR" DROP CONSTRAINT "TMOVKAR_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "grupos" DROP CONSTRAINT "grupos_organizationId_fkey";

-- AlterTable
ALTER TABLE "CLTEMAE" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "FACTURAG" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "INVCARUNI" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "KARDEX" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "KARREV" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "MOVKAR" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "MPROVED" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "PCLTEG" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "TMOVKAR" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "grupos" ALTER COLUMN "organizationId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "organizaciones" DROP CONSTRAINT "organizaciones_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "organizaciones_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "organizaciones_id_seq";

-- AddForeignKey
ALTER TABLE "INVCARUNI" ADD CONSTRAINT "INVCARUNI_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grupos" ADD CONSTRAINT "grupos_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARDEX" ADD CONSTRAINT "KARDEX_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MOVKAR" ADD CONSTRAINT "MOVKAR_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TMOVKAR" ADD CONSTRAINT "TMOVKAR_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KARREV" ADD CONSTRAINT "KARREV_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MPROVED" ADD CONSTRAINT "MPROVED_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCLTEG" ADD CONSTRAINT "PCLTEG_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CLTEMAE" ADD CONSTRAINT "CLTEMAE_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FACTURAG" ADD CONSTRAINT "FACTURAG_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
