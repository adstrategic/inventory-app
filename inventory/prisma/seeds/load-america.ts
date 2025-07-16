import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CSV_DIR = path.join(__dirname, "../../csv"); // Ajusta si tu carpeta csv está en otro lugar

async function loadCSV(filePath: string) {
  return new Promise<any[]>((resolve, reject) => {
    const records: any[] = [];
    fs.createReadStream(filePath)
      .pipe(parse({ columns: true, skip_empty_lines: true }))
      .on("data", (row) => records.push(row))
      .on("end", () => resolve(records))
      .on("error", reject);
  });
}

async function main() {
  // 1. Cargar países
  const countries = await loadCSV(path.join(CSV_DIR, "countries.csv"));
  const countryIdMap: Record<string, number> = {};

  for (const country of countries) {
    // Puedes filtrar por región aquí si solo quieres América
    if (country.region !== "Americas") continue;
    const pais = await prisma.pais.upsert({
      where: { codigo: country.iso2 },
      update: {},
      create: {
        nombre: country.name,
        codigo: country.iso2,
      },
    });
    countryIdMap[country.id] = pais.id;
  }

  // 2. Cargar estados
  const states = await loadCSV(path.join(CSV_DIR, "states.csv"));
  const stateIdMap: Record<string, number> = {};

  for (const state of states) {
    // Solo estados cuyo país fue cargado
    const paisId = countryIdMap[state.country_id];
    if (!paisId) continue;
    const estado = await prisma.estado.upsert({
      where: { nombre_paisId: { nombre: state.name, paisId } },
      update: {},
      create: {
        nombre: state.name,
        paisId,
      },
    });
    stateIdMap[state.id] = estado.id;
  }

  // 3. Cargar ciudades
  const cities = await loadCSV(path.join(CSV_DIR, "cities.csv"));
  let count = 0;
  for (const city of cities) {
    const estadoId = stateIdMap[city.state_id];
    if (!estadoId) continue;
    await prisma.ciudad.upsert({
      where: { nombre_estadoId: { nombre: city.name, estadoId } },
      update: {},
      create: {
        nombre: city.name,
        estadoId,
      },
    });
    count++;
    if (count % 1000 === 0) console.log(`Cargadas ${count} ciudades...`);
  }

  console.log("Carga completada");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
