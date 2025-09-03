import { PrismaClient } from "@prisma/client";
import * as XLSX from "xlsx";
import * as path from "path";

const prisma = new PrismaClient();

// Type definition for Excel record
interface ExcelRecord {
  [key: string]: any;
}

// Function to convert Excel date number to JavaScript Date
function excelDateToJSDate(excelDate: number): Date {
  // Excel dates start from 1900-01-01, but Excel incorrectly treats 1900 as a leap year
  // So we need to adjust for this
  const excelEpoch = new Date(1900, 0, 1);
  const jsDate = new Date(
    excelEpoch.getTime() + (excelDate - 2) * 24 * 60 * 60 * 1000
  );
  return jsDate;
}

async function loadAccountsReceivable() {
  try {
    console.log("Loading Accounts Receivable data from Excel...");

    // Read the Excel file
    const excelPath = path.join(
      process.cwd(),
      "..",
      "Accounts_Receivable.xlsx"
    );
    const workbook = XLSX.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Excel file`);

    // Clear existing data
    await prisma.accountsReceivable.deleteMany({});
    console.log("Cleared existing accounts receivable data");

    // Insert new data
    for (const record of data) {
      try {
        await prisma.accountsReceivable.create({
          data: {
            date: excelDateToJSDate(record.Date as number),
            customer: record.Customer as string,
            country: record.Country as string,
            seller: record.Seller as string,
            upcoming_amount_receivable_usd: record[
              "Upcoming_Amount_Receivable_USD"
            ]
              ? parseFloat(record["Upcoming_Amount_Receivable_USD"] as string)
              : null,
            due_date: excelDateToJSDate(record.Due_Date as number),
            method_of_payment: record["method of payment"] as string,
            upcoming_due_days: record["Upcoming Due days"]
              ? parseInt(record["Upcoming Due days"] as string)
              : null,
            days_expired_31_a_60: record["days expired\n31 a 60"]
              ? parseFloat(record["days expired\n31 a 60"] as string)
              : null,
            days_expired_1_a_30: record["days expired\n1 a 30"]
              ? parseFloat(record["days expired\n1 a 30"] as string)
              : null,
            days_expired_61_a_90: record["days expired\n61 a 90"]
              ? parseFloat(record["days expired\n61 a 90"] as string)
              : null,
            days_expired_mas_de_90: record["days expired\n + de 90"]
              ? parseFloat(record["days expired\n + de 90"] as string)
              : null,
          },
        });
      } catch (error) {
        console.error(`Error inserting record:`, record, error);
      }
    }

    console.log("Successfully loaded accounts receivable data");
  } catch (error) {
    console.error("Error loading accounts receivable data:", error);
    throw error;
  }
}

async function loadDSO() {
  try {
    console.log("Loading DSO data from Excel...");

    // Read the Excel file
    const excelPath = path.join(process.cwd(), "..", "DSO.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in DSO Excel file`);

    // Clear existing data
    await prisma.dSO.deleteMany({});
    console.log("Cleared existing DSO data");

    // Insert new data
    for (const record of data) {
      try {
        await prisma.dSO.create({
          data: {
            fecha_periodo: excelDateToJSDate(record["Fecha Periodo"] as number),
            cuentas_por_cobrar: parseFloat(
              record["Cuentas por Cobrar"] as string
            ),
            ventas_a_credito: parseFloat(record["Ventas a Credito"] as string),
            periodo: parseInt(record["Periodo"] as string),
            dso: parseFloat(record["DSO"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting DSO record:`, record, error);
      }
    }

    console.log("Successfully loaded DSO data");
  } catch (error) {
    console.error("Error loading DSO data:", error);
    throw error;
  }
}

async function loadInventoryFisCaruni() {
  try {
    console.log("Loading InventoryFis Caruni data from Excel...");

    const excelPath = path.join(process.cwd(), "..", "InventoryFis.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Caruni"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Caruni sheet`);

    await prisma.inventoryFisCaruni.deleteMany({});
    console.log("Cleared existing Caruni data");

    for (const record of data) {
      try {
        await prisma.inventoryFisCaruni.create({
          data: {
            cgrupo: parseInt(record["CGRUPO"] as string),
            ccodigo: parseInt(record["CCODIGO"] as string),
            cdescripcion: record["CDESCRIPCION"] as string,
            cunidad: record["CUNIDAD"] as string,
            cprecio_pub: parseFloat(record["CPRECIO-PUB"] as string),
            cmargen: parseFloat(record["CMARGEN"] as string),
            ctope_desc: parseFloat(record["CTOPE-DESC"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Caruni record:`, record, error);
      }
    }

    console.log("Successfully loaded Caruni data");
  } catch (error) {
    console.error("Error loading Caruni data:", error);
    throw error;
  }
}

async function loadInventoryFisKardex() {
  try {
    console.log("Loading InventoryFis Kardex data from Excel...");

    const excelPath = path.join(process.cwd(), "..", "InventoryFis.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Kardex"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Kardex sheet`);

    await prisma.inventoryFisKardex.deleteMany({});
    console.log("Cleared existing Kardex data");

    for (const record of data) {
      try {
        await prisma.inventoryFisKardex.create({
          data: {
            ckgrupo: parseInt(record["CKGRUPO"] as string),
            ckcodigo: parseInt(record["CKCODIGO"] as string),
            cdescripcion: record["CDESCRIPCION"] as string,
            kexistencia_fis_i: parseFloat(
              record["KEXISTENCIA-FIS-I"] as string
            ),
            kentradas: parseFloat(record["KENTRADAS"] as string),
            kvalor_entradas: parseFloat(record["KVALOR-ENTRADAS"] as string),
            ksalidas: parseFloat(record["KSALIDAS"] as string),
            kvalor_salidas: parseFloat(record["KVALOR-SALIDAS"] as string),
            kexistencia_fis_f: parseFloat(
              record["KEXISTENCIA-FIS-F"] as string
            ),
            kcosto_ult: parseFloat(record["KCOSTO-ULT"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Kardex record:`, record, error);
      }
    }

    console.log("Successfully loaded Kardex data");
  } catch (error) {
    console.error("Error loading Kardex data:", error);
    throw error;
  }
}

async function loadInventoryFisKardexLote() {
  try {
    console.log("Loading InventoryFis KardexLote data from Excel...");

    const excelPath = path.join(process.cwd(), "..", "InventoryFis.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["KardexLote"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in KardexLote sheet`);

    await prisma.inventoryFisKardexLote.deleteMany({});
    console.log("Cleared existing KardexLote data");

    for (const record of data) {
      try {
        await prisma.inventoryFisKardexLote.create({
          data: {
            cklgrupo: parseInt(record["CKLGRUPO"] as string),
            cklcodigo: parseInt(record["CKLCODIGO"] as string),
            ckldescripcion: record["CKLDESCRIPCION"] as string,
            cklpaisorigen: parseInt(record["CKLPAISORIGEN"] as string),
            cklpaisorigenn: record["CKLPAISORIGENN"] as string,
            ckllote: parseInt(record["CKLLOTE"] as string),
            cklexistencia_fis_i: parseFloat(
              record["CKLEXISTENCIA-FIS-I"] as string
            ),
            cklentradas: parseFloat(record["CKLENTRADAS"] as string),
            cklvalor_entradas: parseFloat(
              record["CKLVALOR-ENTRADAS"] as string
            ),
            cklsalidas: parseFloat(record["CKLSALIDAS"] as string),
            cklvalor_salidas: parseFloat(record["CKLVALOR-SALIDAS"] as string),
            cklexistencia_fis_f: parseFloat(
              record["CKLEXISTENCIA-FIS-F"] as string
            ),
            cklcosto_ult: parseFloat(record["CKLCOSTO-ULT"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting KardexLote record:`, record, error);
      }
    }

    console.log("Successfully loaded KardexLote data");
  } catch (error) {
    console.error("Error loading KardexLote data:", error);
    throw error;
  }
}

async function loadInventoryFisMovkar() {
  try {
    console.log("Loading InventoryFis Movkar data from Excel...");

    const excelPath = path.join(process.cwd(), "..", "InventoryFis.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Movkar"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Movkar sheet`);

    await prisma.inventoryFisMovkar.deleteMany({});
    console.log("Cleared existing Movkar data");

    for (const record of data) {
      try {
        await prisma.inventoryFisMovkar.create({
          data: {
            mvseq: parseInt(record["MVSEQ"] as string),
            mvgrupo: parseInt(record["MVGRUPO"] as string),
            mvcodigo: parseInt(record["MVCODIGO"] as string),
            cdescripcion: record["CDESCRIPCION"] as string,
            mvfecha: excelDateToJSDate(record["MVFECHA"] as number),
            mvpedido_fac: parseInt(record["MVPEDIDO/FAC"] as string),
            mvtipo: parseInt(record["MVTIPO"] as string),
            mvclase: parseInt(record["MVCLASE"] as string),
            mvdesctm: record["MVDESCTM"] as string,
            mvnro_doc: parseInt(record["MVNRO-DOC"] as string),
            mvpaisorigen: parseInt(record["MVPAISORIGEN"] as string),
            mvpaisorigenn: record["MVPAISORIGENN"] as string,
            mvprov_cliente: parseInt(record["MVPROV-CLIENTE"] as string),
            mvdescprov: record["MVDESCPROV"] as string,
            mvcantidad: parseFloat(record["MVCANTIDAD"] as string),
            mvcosto: parseFloat(record["MVCOSTO"] as string),
            mvprecio: parseFloat(record["MVPRECIO"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Movkar record:`, record, error);
      }
    }

    console.log("Successfully loaded Movkar data");
  } catch (error) {
    console.error("Error loading Movkar data:", error);
    throw error;
  }
}

async function loadInventoryRotacion() {
  try {
    console.log("Loading InventoryRotacion data from Excel...");

    const excelPath = path.join(process.cwd(), "..", "InventoryRotacion.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Inventory"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in InventoryRotacion sheet`);

    await prisma.inventoryRotacion.deleteMany({});
    console.log("Cleared existing InventoryRotacion data");

    for (const record of data) {
      try {
        await prisma.inventoryRotacion.create({
          data: {
            purchase_date: excelDateToJSDate(record["Purchase date"] as number),
            product: record["Product"] as string,
            country_of_origin: record["Country of Origin"] as string,
            stock_ini: parseFloat(record["Stock_Ini"] as string),
            ending_stocks: parseFloat(record["ending_stocks"] as string),
            days_of_period: parseInt(record["days of period"] as string),
            cost_mont: parseFloat(record["Cost_Mont"] as string),
            inv_prom: parseFloat(record["Inv_Prom"] as string),
            rotacion: parseFloat(record["Rotacion"] as string),
            year: parseInt(record["Year"] as string),
            month: parseInt(record["Month"] as string),
            year_mont: record["Year_Mont"] as string,
          },
        });
      } catch (error) {
        console.error(
          `Error inserting InventoryRotacion record:`,
          record,
          error
        );
      }
    }

    console.log("Successfully loaded InventoryRotacion data");
  } catch (error) {
    console.error("Error loading InventoryRotacion data:", error);
    throw error;
  }
}

async function loadLiquidacionesEncabezado() {
  try {
    console.log("Loading Liquidaciones Encabezado data from Excel...");

    const excelPath = path.join(
      process.cwd(),
      "..",
      "Liquidacion_varias_pestanas.xlsx"
    );
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Liquidaciones encabezado"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(
      `Found ${data.length} records in Liquidaciones encabezado sheet`
    );

    await prisma.liquidacionesEncabezado.deleteMany({});
    console.log("Cleared existing Liquidaciones encabezado data");

    for (const record of data) {
      try {
        await prisma.liquidacionesEncabezado.create({
          data: {
            nro_lote: record["NroLote"] as string,
            date: excelDateToJSDate(record["Date"] as number),
            stock: parseFloat(record["Stock"] as string),
            supplier: record["Supplier"] as string,
            origen: record["Origen"] as string,
          },
        });
      } catch (error) {
        console.error(
          `Error inserting Liquidaciones encabezado record:`,
          record,
          error
        );
      }
    }

    console.log("Successfully loaded Liquidaciones encabezado data");
  } catch (error) {
    console.error("Error loading Liquidaciones encabezado data:", error);
    throw error;
  }
}

async function loadLiquidacionesGastos() {
  try {
    console.log("Loading Liquidaciones Gastos data from Excel...");

    const excelPath = path.join(
      process.cwd(),
      "..",
      "Liquidacion_varias_pestanas.xlsx"
    );
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Gastos"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Gastos sheet`);

    await prisma.liquidacionesGastos.deleteMany({});
    console.log("Cleared existing Gastos data");

    for (const record of data) {
      try {
        await prisma.liquidacionesGastos.create({
          data: {
            nro_lote: record["NroLote"] as string,
            transaction_gto: record["TransactionGto"] as string,
            cod_concep_gto: parseInt(record["CodConcepGto"] as string),
            description_gto: record["DescriptionGto"] as string,
            nro_dcto_gto: parseInt(record["NroDctoGto"] as string),
            amount_gtos: parseFloat(record["AmountGtos"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Gastos record:`, record, error);
      }
    }

    console.log("Successfully loaded Gastos data");
  } catch (error) {
    console.error("Error loading Gastos data:", error);
    throw error;
  }
}

async function loadLiquidacionesCostos() {
  try {
    console.log("Loading Liquidaciones Costos data from Excel...");

    const excelPath = path.join(
      process.cwd(),
      "..",
      "Liquidacion_varias_pestanas.xlsx"
    );
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Costos"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Costos sheet`);

    await prisma.liquidacionesCostos.deleteMany({});
    console.log("Cleared existing Costos data");

    for (const record of data) {
      try {
        await prisma.liquidacionesCostos.create({
          data: {
            nro_lote: record["NroLote"] as string,
            transaction_cto: record["TransactionCto"] as string,
            cod_concep_cto: parseInt(record["CodConcepCto"] as string),
            description_cto: record["DescriptionCto"] as string,
            nro_dcto_cto: parseInt(record["NroDctoCto"] as string),
            amount_ctos: parseFloat(record["AmountCtos"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Costos record:`, record, error);
      }
    }

    console.log("Successfully loaded Costos data");
  } catch (error) {
    console.error("Error loading Costos data:", error);
    throw error;
  }
}

async function loadLiquidacionesVentas() {
  try {
    console.log("Loading Liquidaciones Ventas data from Excel...");

    const excelPath = path.join(
      process.cwd(),
      "..",
      "Liquidacion_varias_pestanas.xlsx"
    );
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Ventas"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Ventas sheet`);

    await prisma.liquidacionesVentas.deleteMany({});
    console.log("Cleared existing Ventas data");

    for (const record of data) {
      try {
        await prisma.liquidacionesVentas.create({
          data: {
            nro_lote: record["NroLote"] as string,
            transaction_vta: record["TransactionVta"] as string,
            cod_concep_vta: parseInt(record["CodConcepVta"] as string),
            description_vta: record["DescriptionVta"] as string,
            nro_dcto_vta: parseInt(record["NroDctoVta"] as string),
            amount_vtas: parseFloat(record["AmountVtas"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Ventas record:`, record, error);
      }
    }

    console.log("Successfully loaded Ventas data");
  } catch (error) {
    console.error("Error loading Ventas data:", error);
    throw error;
  }
}

async function loadLiquidacionesResumen() {
  try {
    console.log("Loading Liquidaciones Resumen data from Excel...");

    const excelPath = path.join(
      process.cwd(),
      "..",
      "Liquidacion_varias_pestanas.xlsx"
    );
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["Resumen"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in Resumen sheet`);

    await prisma.liquidacionesResumen.deleteMany({});
    console.log("Cleared existing Resumen data");

    for (const record of data) {
      try {
        await prisma.liquidacionesResumen.create({
          data: {
            nro_lote: record["NroLote"] as string,
            t_amount_gtos: parseFloat(record["TAmountGtos"] as string),
            t_amount_ctos: parseFloat(record["TAmountCtos"] as string),
            t_sum_gtos_ctos: parseFloat(record["TSumGtos-Ctos"] as string),
            t_amount_vtas: parseFloat(record["TAmountVtas"] as string),
            t_amount_rta: parseFloat(record["TAmountRta"] as string),
            t_amount_rta_pct: parseFloat(record["TAmountRta%"] as string),
          },
        });
      } catch (error) {
        console.error(`Error inserting Resumen record:`, record, error);
      }
    }

    console.log("Successfully loaded Resumen data");
  } catch (error) {
    console.error("Error loading Resumen data:", error);
    throw error;
  }
}

// TODO: Add more table loading functions here
// async function loadOtherTable() { ... }

// Main function to load all dashboard tables
async function loadSalesAc() {
  try {
    console.log("Loading SalesAc data from Excel...");

    const excelPath = path.join(process.cwd(), "..", "SalesAc.xlsx");
    const workbook = XLSX.readFile(excelPath);
    const worksheet = workbook.Sheets["SalesAc"];
    const data = XLSX.utils.sheet_to_json(worksheet) as ExcelRecord[];

    console.log(`Found ${data.length} records in SalesAc sheet`);

    await prisma.salesAc.deleteMany({});
    console.log("Cleared existing SalesAc data");

    for (const record of data) {
      try {
        await prisma.salesAc.create({
          data: {
            date: excelDateToJSDate(record["Date"] as number),
            customer: record["Customer"] as string,
            invoice_number: record["Invoice Number"] as number,
            product: record["Product"] as string,
            region: record["Region"] as string,
            seller: record["Seller"] as string,
            units_sold: record["Units_Sold"] as number,
            unit_price_usd: parseFloat(record["Unit_Price_USD"] as string),
            total_sales_usd: parseFloat(record["Total_Sales_USD"] as string),
            year: record["Year"] as number,
            month: record["Month"] as number,
            year_month: record["Year_Month"] as string,
          },
        });
      } catch (error) {
        console.error(`Error inserting SalesAc record:`, record, error);
      }
    }

    console.log("Successfully loaded SalesAc data");
  } catch (error) {
    console.error("Error loading SalesAc data:", error);
    throw error;
  }
}

async function loadAllDashboardTables() {
  try {
    console.log("Starting to load all dashboard tables...");

    // Load Accounts Receivable
    await loadAccountsReceivable();

    // Load DSO
    await loadDSO();

    // Load InventoryFis tables
    await loadInventoryFisCaruni();
    await loadInventoryFisKardex();
    await loadInventoryFisKardexLote();
    await loadInventoryFisMovkar();

    // Load InventoryRotacion
    await loadInventoryRotacion();

    // Load Liquidaciones tables
    await loadLiquidacionesEncabezado();
    await loadLiquidacionesGastos();
    await loadLiquidacionesCostos();
    await loadLiquidacionesVentas();
    await loadLiquidacionesResumen();

    // Load SalesAc
    await loadSalesAc();

    // TODO: Add more table loading calls here
    // await loadOtherTable();

    console.log("All dashboard tables loaded successfully!");
  } catch (error) {
    console.error("Error loading dashboard tables:", error);
    throw error;
  }
}

// Run the seed function
loadAllDashboardTables()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
