// prisma/seeds/proveedores.seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function seedProveedores() {
  console.log("🌱 Sembrando datos de ubicación geográfica...");

  // Crear países, estados y ciudades primero
  const colombia = await prisma.pais.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Colombia",
    },
  });

  const cundinamarca = await prisma.estado.upsert({
    where: { id: 1 },
    update: {},
    create: {
      paisId: colombia.id,
      nombre: "Cundinamarca",
    },
  });

  const antioquia = await prisma.estado.upsert({
    where: { id: 2 },
    update: {},
    create: {
      paisId: colombia.id,
      nombre: "Antioquia",
    },
  });

  const valle = await prisma.estado.upsert({
    where: { id: 3 },
    update: {},
    create: {
      paisId: colombia.id,
      nombre: "Valle del Cauca",
    },
  });

  const santander = await prisma.estado.upsert({
    where: { id: 4 },
    update: {},
    create: {
      paisId: colombia.id,
      nombre: "Santander",
    },
  });

  const atlantico = await prisma.estado.upsert({
    where: { id: 5 },
    update: {},
    create: {
      paisId: colombia.id,
      nombre: "Atlántico",
    },
  });

  // Crear ciudades
  const bogota = await prisma.ciudad.upsert({
    where: { id: 1 },
    update: {},
    create: {
      estadoId: cundinamarca.id,
      nombre: "Bogotá",
    },
  });

  const medellin = await prisma.ciudad.upsert({
    where: { id: 2 },
    update: {},
    create: {
      estadoId: antioquia.id,
      nombre: "Medellín",
    },
  });

  const cali = await prisma.ciudad.upsert({
    where: { id: 3 },
    update: {},
    create: {
      estadoId: valle.id,
      nombre: "Cali",
    },
  });

  const bucaramanga = await prisma.ciudad.upsert({
    where: { id: 4 },
    update: {},
    create: {
      estadoId: santander.id,
      nombre: "Bucaramanga",
    },
  });

  const barranquilla = await prisma.ciudad.upsert({
    where: { id: 5 },
    update: {},
    create: {
      estadoId: atlantico.id,
      nombre: "Barranquilla",
    },
  });

  console.log("🌱 Sembrando proveedores ficticios...");

  // Crear proveedores ficticios
  const proveedoresFicticios = [
    {
      MPNro: "9001234567890",
      MPDescripcion: "Distribuidora Nacional S.A.S",
      MPResponsable: "Carlos Rodríguez",
      MPCorreo: "carlosrodriguez@gmail.com",
      MPDireccion: "Calle 72 # 15-45",
      ciudadId: bogota.id,
      MPTelefono: "3011234567",
      MPRetencion: "SI",
      organizacionId: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      usuario: "nikofoque",
    },
    {
      MPNro: "9009876543210",
      MPDescripcion: "Comercializadora del Valle Ltda",
      MPResponsable: "María Fernanda López",
      MPCorreo: "mariafernanda@gmail.com",
      MPDireccion: "Avenida 6N # 25-80",
      ciudadId: cali.id,
      MPTelefono: "3187654321",
      MPRetencion: "NO",
      organizacionId: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      usuario: "nikofoque",
    },
    {
      MPNro: "9005555444333",
      MPDescripcion: "Suministros Industriales Antioquia",
      MPResponsable: "Andrés Mejía Cardona",
      MPCorreo: "andresmejia@gmail.com",
      MPDireccion: "Carrera 50 # 30-12",
      ciudadId: medellin.id,
      MPTelefono: "3045551234",
      MPRetencion: "SI",
      organizacionId: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      usuario: "nikofoque",
    },
    {
      MPNro: "9003333222111",
      MPDescripcion: "Proveeduría Costa Caribe E.U.",
      MPResponsable: "Laura Patricia Mendoza",
      MPCorreo: "laurapatricia@gmail.com",
      MPDireccion: "Calle 84 # 52-30",
      ciudadId: barranquilla.id,
      MPTelefono: "3158887777",
      MPRetencion: "NO",
      organizacionId: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      usuario: "nikofoque",
    },
    {
      MPNro: "9007777888999",
      MPDescripcion: "Equipos y Tecnología Santander",
      MPResponsable: "Roberto Silva Vargas",
      MPCorreo: "robertosilva@gmail.com",
      MPDireccion: "Carrera 27 # 45-67",
      ciudadId: bucaramanga.id,
      MPTelefono: "3176669999",
      MPRetencion: "SI",
      organizacionId: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      usuario: "nikofoque",
    },
  ];

  await prisma.organizacion.create({
    data: {
      id: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      keycloakId: "e09105b0-a883-4db3-90c4-2dc1725bf919",
      nombre: "Cima produce inc",
      activa: true,
    },
  });

  // Insertar proveedores usando upsert para evitar duplicados
  for (const proveedor of proveedoresFicticios) {
    await prisma.mPROVED.upsert({
      where: { MPNro: proveedor.MPNro },
      update: {
        MPDescripcion: proveedor.MPDescripcion,
        MPResponsable: proveedor.MPResponsable,
        MPDireccion: proveedor.MPDireccion,
        ciudadId: proveedor.ciudadId,
        MPTelefono: proveedor.MPTelefono,
        MPRetencion: proveedor.MPRetencion,
      },
      create: proveedor,
    });

    console.log(`✅ Proveedor creado: ${proveedor.MPDescripcion}`);
  }

  console.log("🎉 Proveedores ficticios creados exitosamente!");
}

// Si este archivo se ejecuta directamente
if (require.main === module) {
  seedProveedores()
    .catch((e) => {
      console.error("❌ Error al sembrar proveedores:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
