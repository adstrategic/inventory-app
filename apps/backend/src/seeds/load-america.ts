import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parse } from "csv-parse";
import { prisma } from "../core/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CSV_DIR = path.resolve(__dirname, "../../csv");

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
    const pais = await prisma.pais.findFirst({
      where: { codigo: country.iso2, organizationId: null },
    });

    if (pais) {
      // País ya existe, usar su ID
      countryIdMap[country.id] = pais.id;
    } else {
      // Crear nuevo país
      const nuevoPais = await prisma.pais.create({
        data: {
          nombre: country.name,
          codigo: country.iso2,
        },
      });
      countryIdMap[country.id] = nuevoPais.id;
    }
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

  const cityData = [];
  for (const city of cities) {
    const estadoId = stateIdMap[city.state_id];
    if (!estadoId) continue;
    cityData.push({ nombre: city.name, estadoId });
  }

  console.log(`Insertando ${cityData.length} ciudades con createMany...`);
  await prisma.ciudad.createMany({
    data: cityData,
    skipDuplicates: true, // Similar a la lógica de upsert
  });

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
