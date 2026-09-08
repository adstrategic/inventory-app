-- AlterTable
ALTER TABLE "business"."dispatch_order_u" ADD COLUMN     "DOUDispatchAsInvcaruniId" INTEGER;

-- AlterTable
ALTER TABLE "business"."facturau" ADD COLUMN     "FUDispatchAsInvcaruniId" INTEGER;

-- AddForeignKey
ALTER TABLE "business"."dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUDispatchAsInvcaruniId_fkey" FOREIGN KEY ("DOUDispatchAsInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."facturau" ADD CONSTRAINT "facturau_FUDispatchAsInvcaruniId_fkey" FOREIGN KEY ("FUDispatchAsInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE SET NULL ON UPDATE CASCADE;
