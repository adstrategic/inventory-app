-- CreateTable
CREATE TABLE "organizacion_ciudad" (
    "organizationId" TEXT NOT NULL,
    "ciudadId" INTEGER NOT NULL,

    CONSTRAINT "organizacion_ciudad_pkey" PRIMARY KEY ("organizationId","ciudadId")
);

-- AddForeignKey
ALTER TABLE "organizacion_ciudad" ADD CONSTRAINT "organizacion_ciudad_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizacion_ciudad" ADD CONSTRAINT "organizacion_ciudad_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
