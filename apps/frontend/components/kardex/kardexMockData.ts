import { KardexProduct, KardexLot, KardexTransaction, MonthlyKardexData } from "./kardexTypes";

export const mockKardexProducts: KardexProduct[] = [
  {
    id: "p1",
    group: "Citrus",
    code: "LM-001",
    name: "Persian Limes",
    unit: "CAJA",
    salesPrice: 22.50,
    invIni: 500,
    inputs: 2000,
    inputsUSD: 24000,
    outputs: 1800,
    outputsUSD: 40500,
    invEnd: 700,
    lastCost: 12.00,
    stockValue: 8400,
    minStock: 400
  },
  {
    id: "p2",
    group: "Tropical",
    code: "AV-002",
    name: "Hass Avocados",
    unit: "CAJA",
    salesPrice: 45.00,
    invIni: 200,
    inputs: 1500,
    inputsUSD: 37500,
    outputs: 1600,
    outputsUSD: 72000,
    invEnd: 100, // LOW STOCK
    lastCost: 25.00,
    stockValue: 2500,
    minStock: 300
  },
  {
    id: "p3",
    group: "Tropical",
    code: "MG-003",
    name: "Tommy Mangos",
    unit: "CAJA",
    salesPrice: 15.00,
    invIni: 800,
    inputs: 3000,
    inputsUSD: 24000,
    outputs: 2500,
    outputsUSD: 37500,
    invEnd: 1300,
    lastCost: 8.00,
    stockValue: 10400,
    minStock: 600
  },
  {
    id: "p4",
    group: "Tropical",
    code: "PA-004",
    name: "Golden Pineapples",
    unit: "CAJA",
    salesPrice: 18.00,
    invIni: 100,
    inputs: 1000,
    inputsUSD: 10000,
    outputs: 1100,
    outputsUSD: 19800,
    invEnd: 0,
    lastCost: 10.00,
    stockValue: 0,
    minStock: 200
  }
];

export const mockKardexLots: KardexLot[] = [
  { id: "l1", origen: "1", lote: "4587", documento: "PO-001", productId: "p1", productName: "Persian Limes", invIni: 500, inputs: 1000, outputs: 1000, invEnd: 500 },
  { id: "l2", origen: "2", lote: "4588", documento: "PO-008", productId: "p1", productName: "Persian Limes", invIni: 0, inputs: 1000, outputs: 800, invEnd: 200 },
  { id: "l3", origen: "3", lote: "9921", documento: "PO-002", productId: "p2", productName: "Hass Avocados", invIni: 200, inputs: 1500, outputs: 1600, invEnd: 100 },
  { id: "l4", origen: "1", lote: "3310", documento: "PO-015", productId: "p3", productName: "Tommy Mangos", invIni: 800, inputs: 1500, outputs: 2300, invEnd: 0 }, // CLOSED
  { id: "l5", origen: "4", lote: "3311", documento: "PO-022", productId: "p3", productName: "Tommy Mangos", invIni: 0, inputs: 1500, outputs: 200, invEnd: 1300 },
  { id: "l6", origen: "2", lote: "7742", documento: "PO-005", productId: "p4", productName: "Golden Pineapples", invIni: 100, inputs: 1000, outputs: 1100, invEnd: 0 }, // CLOSED
];

export const mockKardexTransactions: KardexTransaction[] = [
  // Limes (p1)
  { id: "t1", type: 1, classStr: "101", transac: "Importación", date: "15 Jan 2025", nrDoc: "4587", productId: "p1", csmSppl: "MEXICANA DE FRUTAS", noPurchaseInv: "PO-001", amount: 1000, lastCost: 12.00, salePrice: 0 },
  { id: "t2", type: 2, classStr: "201", transac: "Venta", date: "20 Jan 2025", nrDoc: "4587", productId: "p1", csmSppl: "SUPERMART INC", noPurchaseInv: "INV-100", amount: 500, lastCost: 12.00, salePrice: 22.50 },
  { id: "t3", type: 2, classStr: "201", transac: "Venta", date: "05 Feb 2025", nrDoc: "4587", productId: "p1", csmSppl: "FRESH FARMS LLC", noPurchaseInv: "INV-105", amount: 500, lastCost: 12.00, salePrice: 22.50 },
  { id: "t4", type: 1, classStr: "101", transac: "Importación", date: "10 Feb 2025", nrDoc: "4588", productId: "p1", csmSppl: "MEXICANA DE FRUTAS", noPurchaseInv: "PO-008", amount: 1000, lastCost: 12.00, salePrice: 0 },
  { id: "t5", type: 2, classStr: "201", transac: "Venta", date: "12 Mar 2025", nrDoc: "4588", productId: "p1", csmSppl: "GLOBAL FRUIT CORP", noPurchaseInv: "INV-112", amount: 800, lastCost: 12.00, salePrice: 22.50 },
  
  // Avocados (p2)
  { id: "t6", type: 1, classStr: "101", transac: "Importación", date: "10 Jan 2025", nrDoc: "9921", productId: "p2", csmSppl: "COLOMBIANA DE FRUTAS", noPurchaseInv: "PO-002", amount: 1500, lastCost: 25.00, salePrice: 0 },
  { id: "t7", type: 2, classStr: "201", transac: "Venta", date: "18 Jan 2025", nrDoc: "9921", productId: "p2", csmSppl: "NATURAL FRUITS", noPurchaseInv: "INV-101", amount: 800, lastCost: 25.00, salePrice: 45.00 },
  { id: "t8", type: 2, classStr: "201", transac: "Venta", date: "25 Feb 2025", nrDoc: "9921", productId: "p2", csmSppl: "LA FRUTERIA", noPurchaseInv: "INV-108", amount: 700, lastCost: 25.00, salePrice: 45.00 },
  { id: "t9", type: 3, classStr: "301", transac: "Ajuste", date: "28 Feb 2025", nrDoc: "9921", productId: "p2", csmSppl: "WAREHOUSE QA", noPurchaseInv: "ADJ-01", amount: -100, lastCost: 25.00, salePrice: 0 },
  
  // Mangos (p3)
  { id: "t10", type: 1, classStr: "101", transac: "Importación", date: "05 Mar 2025", nrDoc: "3310", productId: "p3", csmSppl: "AGRO EXPORT INC", noPurchaseInv: "PO-015", amount: 1500, lastCost: 8.00, salePrice: 0 },
  { id: "t11", type: 2, classStr: "201", transac: "Venta", date: "15 Mar 2025", nrDoc: "3310", productId: "p3", csmSppl: "SUPERMART INC", noPurchaseInv: "INV-120", amount: 1200, lastCost: 8.00, salePrice: 15.00 },
  { id: "t12", type: 2, classStr: "201", transac: "Venta", date: "20 Mar 2025", nrDoc: "3310", productId: "p3", csmSppl: "VERDURAS DEL NORTE", noPurchaseInv: "INV-125", amount: 1100, lastCost: 8.00, salePrice: 15.00 },
  { id: "t13", type: 1, classStr: "101", transac: "Importación", date: "02 Apr 2025", nrDoc: "3311", productId: "p3", csmSppl: "AGRO EXPORT INC", noPurchaseInv: "PO-022", amount: 1500, lastCost: 8.00, salePrice: 0 },
  { id: "t14", type: 2, classStr: "201", transac: "Venta", date: "10 Apr 2025", nrDoc: "3311", productId: "p3", csmSppl: "FRESH FARMS LLC", noPurchaseInv: "INV-130", amount: 200, lastCost: 8.00, salePrice: 15.00 },
  
  // Pineapples (p4)
  { id: "t15", type: 1, classStr: "101", transac: "Importación", date: "20 Jan 2025", nrDoc: "7742", productId: "p4", csmSppl: "COLOMBIANA DE FRUTAS", noPurchaseInv: "PO-005", amount: 1000, lastCost: 10.00, salePrice: 0 },
  { id: "t16", type: 2, classStr: "201", transac: "Venta", date: "01 Feb 2025", nrDoc: "7742", productId: "p4", csmSppl: "TROPICAL DISTRIBUTORS", noPurchaseInv: "INV-102", amount: 600, lastCost: 10.00, salePrice: 18.00 },
  { id: "t17", type: 2, classStr: "201", transac: "Venta", date: "15 Feb 2025", nrDoc: "7742", productId: "p4", csmSppl: "LA FRUTERIA", noPurchaseInv: "INV-106", amount: 400, lastCost: 10.00, salePrice: 18.00 },
  { id: "t18", type: 3, classStr: "301", transac: "Devolución", date: "18 Feb 2025", nrDoc: "7742", productId: "p4", csmSppl: "LA FRUTERIA", noPurchaseInv: "RET-01", amount: 100, lastCost: 10.00, salePrice: 0 },
  { id: "t19", type: 2, classStr: "201", transac: "Venta", date: "25 Feb 2025", nrDoc: "7742", productId: "p4", csmSppl: "SUPERMART INC", noPurchaseInv: "INV-110", amount: 100, lastCost: 10.00, salePrice: 18.00 },
  { id: "t20", type: 3, classStr: "301", transac: "Ajuste", date: "28 Feb 2025", nrDoc: "7742", productId: "p4", csmSppl: "WAREHOUSE QA", noPurchaseInv: "ADJ-02", amount: -100, lastCost: 10.00, salePrice: 0 },
];

export const mockMonthlyKardex: MonthlyKardexData[] = [
  { month: "Jan", inputs: 2500, outputs: 1300, stockValue: 12000 },
  { month: "Feb", inputs: 1000, outputs: 2200, stockValue: 8500 },
  { month: "Mar", inputs: 1500, outputs: 3100, stockValue: 6000 },
  { month: "Apr", inputs: 1500, outputs: 200, stockValue: 18000 },
  { month: "May", inputs: 1000, outputs: 800, stockValue: 20000 },
  { month: "Jun", inputs: 0, outputs: 400, stockValue: 21300 },
];
