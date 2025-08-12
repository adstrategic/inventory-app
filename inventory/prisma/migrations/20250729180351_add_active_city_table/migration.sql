-- CreateTable
CREATE TABLE "organizacion_ciudad" (
    "organizacionId" TEXT NOT NULL,
    "ciudadId" INTEGER NOT NULL,

    CONSTRAINT "organizacion_ciudad_pkey" PRIMARY KEY ("organizacionId","ciudadId")
);

-- AddForeignKey
ALTER TABLE "organizacion_ciudad" ADD CONSTRAINT "organizacion_ciudad_organizacionId_fkey" FOREIGN KEY ("organizacionId") REFERENCES "organizaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizacion_ciudad" ADD CONSTRAINT "organizacion_ciudad_ciudadId_fkey" FOREIGN KEY ("ciudadId") REFERENCES "ciudades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
