-- AlterTable
ALTER TABLE "invcaruni" ADD COLUMN     "CKProductoPadreId" INTEGER;

-- AddForeignKey
ALTER TABLE "invcaruni" ADD CONSTRAINT "invcaruni_CKProductoPadreId_fkey" FOREIGN KEY ("CKProductoPadreId") REFERENCES "invcaruni"("CKId") ON DELETE SET NULL ON UPDATE CASCADE;
