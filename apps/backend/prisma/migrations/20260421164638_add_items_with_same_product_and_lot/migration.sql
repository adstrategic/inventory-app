-- AlterTable
ALTER TABLE "business"."dispatch_order_u" ADD COLUMN     "DOUOriginalItemId" INTEGER;

-- CreateIndex
CREATE INDEX "dispatch_order_u_DOUOrganizationId_DOUOriginalItemId_idx" ON "business"."dispatch_order_u"("DOUOrganizationId", "DOUOriginalItemId");

-- AddForeignKey
ALTER TABLE "business"."dispatch_order_u" ADD CONSTRAINT "dispatch_order_u_DOUOriginalItemId_fkey" FOREIGN KEY ("DOUOriginalItemId") REFERENCES "business"."dispatch_order_u"("DOUId") ON DELETE SET NULL ON UPDATE CASCADE;
