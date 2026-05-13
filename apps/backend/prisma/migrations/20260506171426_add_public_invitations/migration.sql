-- CreateEnum
CREATE TYPE "business"."RegistroInvitacionModulo" AS ENUM ('CLIENTE', 'PROVEEDOR', 'VENDEDOR');

-- CreateTable
CREATE TABLE "business"."registro_invitacion" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "modulo" "business"."RegistroInvitacionModulo" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdByUsuario" VARCHAR(100) NOT NULL,
    "invitedEmail" TEXT,
    "defaultsJson" JSONB NOT NULL,

    CONSTRAINT "registro_invitacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "business"."business_email_send_logs" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "business_email_send_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "registro_invitacion_tokenHash_key" ON "business"."registro_invitacion"("tokenHash");

-- CreateIndex
CREATE INDEX "registro_invitacion_organizationId_modulo_usedAt_idx" ON "business"."registro_invitacion"("organizationId", "modulo", "usedAt");

-- CreateIndex
CREATE INDEX "business_email_send_logs_organizationId_idx" ON "business"."business_email_send_logs"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "business_email_send_logs_organizationId_scopeKey_key" ON "business"."business_email_send_logs"("organizationId", "scopeKey");

-- AddForeignKey
ALTER TABLE "business"."registro_invitacion" ADD CONSTRAINT "registro_invitacion_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "auth"."organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."business_email_send_logs" ADD CONSTRAINT "business_email_send_logs_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
