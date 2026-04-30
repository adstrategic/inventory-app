/*
  Warnings:

  - You are about to drop the column `MCFechaPago` on the `mov_cxc` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'PROCESSING', 'PROCESSED', 'FAILED');

-- CreateEnum
CREATE TYPE "OutboxEventType" AS ENUM ('INVOICE_CREATED', 'DISPATCH_ORDER_EMITTED');

-- CreateEnum
CREATE TYPE "AggregateType" AS ENUM ('FACTURA', 'DISPATCH_ORDER');

-- AlterTable
ALTER TABLE "mov_cxc" DROP COLUMN "MCFechaPago",
ADD COLUMN     "MCFecha" DATE,
ALTER COLUMN "MCNroDocumento" SET DATA TYPE TEXT;

-- CreateTable
CREATE TABLE "outbox_events" (
    "id" SERIAL NOT NULL,
    "organizationId" TEXT NOT NULL,
    "eventType" "OutboxEventType" NOT NULL,
    "aggregateType" "AggregateType" NOT NULL,
    "aggregateId" INTEGER NOT NULL,
    "payload" JSONB,
    "status" "OutboxStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "lastError" TEXT,
    "processAfter" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "s3Uploaded" BOOLEAN NOT NULL DEFAULT false,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "emailSkipped" BOOLEAN NOT NULL DEFAULT false,
    "emailResults" JSONB,

    CONSTRAINT "outbox_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "outbox_events_status_processAfter_idx" ON "outbox_events"("status", "processAfter");

-- CreateIndex
CREATE INDEX "outbox_events_organizationId_eventType_idx" ON "outbox_events"("organizationId", "eventType");

-- AddForeignKey
ALTER TABLE "outbox_events" ADD CONSTRAINT "outbox_events_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
