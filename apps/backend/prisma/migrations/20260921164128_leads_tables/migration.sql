-- CreateEnum
CREATE TYPE "business"."LeadGenPriceMode" AS ENUM ('FIXED', 'RANGE');

-- CreateTable
CREATE TABLE "business"."lead_generation_item" (
    "LGIId" SERIAL NOT NULL,
    "LGIOrganizationId" TEXT NOT NULL,
    "LGIInvcaruniId" INTEGER NOT NULL,
    "LGINro" INTEGER NOT NULL,
    "LGIPriceMode" "business"."LeadGenPriceMode" NOT NULL DEFAULT 'FIXED',
    "LGIPrecioFijo" DECIMAL(9,2),
    "LGIPrecioMin" DECIMAL(9,2),
    "LGIPrecioMax" DECIMAL(9,2),
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "lead_generation_item_pkey" PRIMARY KEY ("LGIId")
);

-- CreateTable
CREATE TABLE "business"."lead" (
    "LDId" SERIAL NOT NULL,
    "LDOrganizationId" TEXT NOT NULL,
    "LDBlueBookNumber" TEXT,
    "LDCompanyName" TEXT NOT NULL,
    "LDEmail" TEXT NOT NULL,
    "LDLocation" TEXT,
    "LDPhone" TEXT,
    "creadoOModificado" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" VARCHAR(50) NOT NULL,

    CONSTRAINT "lead_pkey" PRIMARY KEY ("LDId")
);

-- CreateIndex
CREATE INDEX "lead_generation_item_LGIOrganizationId_LGINro_idx" ON "business"."lead_generation_item"("LGIOrganizationId", "LGINro");

-- CreateIndex
CREATE UNIQUE INDEX "lead_generation_item_LGIOrganizationId_LGIInvcaruniId_key" ON "business"."lead_generation_item"("LGIOrganizationId", "LGIInvcaruniId");

-- CreateIndex
CREATE INDEX "lead_LDOrganizationId_LDCompanyName_idx" ON "business"."lead"("LDOrganizationId", "LDCompanyName");

-- CreateIndex
CREATE INDEX "lead_LDOrganizationId_LDBlueBookNumber_idx" ON "business"."lead"("LDOrganizationId", "LDBlueBookNumber");

-- CreateIndex
CREATE UNIQUE INDEX "lead_LDOrganizationId_LDEmail_key" ON "business"."lead"("LDOrganizationId", "LDEmail");

-- AddForeignKey
ALTER TABLE "business"."lead_generation_item" ADD CONSTRAINT "lead_generation_item_LGIOrganizationId_fkey" FOREIGN KEY ("LGIOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."lead_generation_item" ADD CONSTRAINT "lead_generation_item_LGIInvcaruniId_fkey" FOREIGN KEY ("LGIInvcaruniId") REFERENCES "business"."invcaruni"("CKId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "business"."lead" ADD CONSTRAINT "lead_LDOrganizationId_fkey" FOREIGN KEY ("LDOrganizationId") REFERENCES "auth"."organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
