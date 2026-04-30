import { InventoryItem } from "./types";

const generateMockData = (): InventoryItem[] => {
  const products = [
    "Limon Taiti 125gr",
    "Limon Taiti 155gr",
    "Limon Taiti 175gr",
    "Limon Mandarino 175gr"
  ];
  const origins = ["Colombia", "Mexico", "USA"];
  const dates = [
    "2024-07-15",
    "2024-09-10",
    "2024-11-05",
    "2025-01-20",
    "2025-03-15",
    "2025-05-10",
    "2025-07-05",
    "2025-08-25"
  ];

  const data: InventoryItem[] = [];
  let idCounter = 1;

  dates.forEach((date, dateIndex) => {
    products.forEach((product, prodIndex) => {
      // 8 dates * 4 products = 32 items
      const stock = Math.floor(Math.random() * 600) + 100; // 100 to 700
      const unitCostUSD = parseFloat((Math.random() * (3.5 - 0.8) + 0.8).toFixed(2));
      const origin = origins[(dateIndex + prodIndex) % 3]; // distribute origins
      
      // Force some low stock specifically for the badge
      let finalStock = stock;
      const minStock = 150;
      if (idCounter % 8 === 0) {
        finalStock = Math.floor(Math.random() * 50) + 50; // 50 to 100 ensures LOW STOCK
      }

      data.push({
        id: `INV-${idCounter.toString().padStart(3, '0')}`,
        code: `P-1${idCounter.toString().padStart(3, '0')}`,
        product,
        group: prodIndex < 2 ? "Group 1" : "Group 2",
        lot: `L-${date.replace(/-/g, '').substring(2)}${String.fromCharCode(65 + prodIndex)}`,
        inputs: finalStock + Math.floor(Math.random() * 300),
        outputs: Math.floor(Math.random() * 200),
        stock: finalStock,
        purchaseDate: date,
        countryOfOrigin: origin,
        unitCostUSD,
        totalValueUSD: parseFloat((finalStock * unitCostUSD).toFixed(2)),
        minStock,
        dio: Math.floor(Math.random() * 23) + 3, // DIO between 3 and 25
      });
      idCounter++;
    });
  });

  return data;
};

export const mockInventoryData: InventoryItem[] = generateMockData();
