-- AlterEnum
ALTER TYPE "EstadoDispatchOrder" ADD VALUE 'DISPATCHED';

-- AlterTable
ALTER TABLE "dispatch_order_u" ADD COLUMN     "DOUCantidadDevuelta" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "dispatch_order_documents" (
    "DODId" SERIAL NOT NULL,
    "DODOrganizacionId" TEXT NOT NULL,
    "DODDispatchOrderGId" INTEGER NOT NULL,
    "DODFileName" TEXT NOT NULL,
    "DODFileKey" TEXT NOT NULL,
    "DODFileSize" INTEGER NOT NULL,
    "DODMimeType" TEXT NOT NULL,
    "DODUploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "DODUploadedBy" VARCHAR(50) NOT NULL,

    CONSTRAINT "dispatch_order_documents_pkey" PRIMARY KEY ("DODId")
);

-- CreateIndex
CREATE INDEX "dispatch_order_documents_DODOrganizacionId_DODDispatchOrder_idx" ON "dispatch_order_documents"("DODOrganizacionId", "DODDispatchOrderGId");

-- AddForeignKey
ALTER TABLE "dispatch_order_documents" ADD CONSTRAINT "dispatch_order_documents_DODOrganizacionId_fkey" FOREIGN KEY ("DODOrganizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatch_order_documents" ADD CONSTRAINT "dispatch_order_documents_DODDispatchOrderGId_fkey" FOREIGN KEY ("DODDispatchOrderGId") REFERENCES "dispatch_order_g"("DOGId") ON DELETE RESTRICT ON UPDATE CASCADE;
