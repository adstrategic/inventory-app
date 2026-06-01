-- CreateTable: PeriodoCierre
-- Tracks formally closed inventory months. Once a row exists the period is locked.
CREATE TABLE "business"."periodos_cierre" (
    "id" SERIAL NOT NULL,
    "organizationId" TEXT NOT NULL,
    "mes" SMALLINT NOT NULL,
    "ano" SMALLINT NOT NULL,
    "cerradoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cerradoPor" VARCHAR(50) NOT NULL,

    CONSTRAINT "periodos_cierre_pkey" PRIMARY KEY ("id")
);

-- CreateTable: PeriodoActivo
-- Stores each user's currently selected working period (one row per user-org pair).
CREATE TABLE "business"."periodos_activos" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "mes" SMALLINT NOT NULL,
    "ano" SMALLINT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "periodos_activos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "periodos_cierre_organizationId_mes_ano_key" ON "business"."periodos_cierre"("organizationId", "mes", "ano");

-- CreateIndex
CREATE UNIQUE INDEX "periodos_activos_userId_organizationId_key" ON "business"."periodos_activos"("userId", "organizationId");

-- AddForeignKey
ALTER TABLE "business"."periodos_cierre" ADD CONSTRAINT "periodos_cierre_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."periodos_activos" ADD CONSTRAINT "periodos_activos_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
