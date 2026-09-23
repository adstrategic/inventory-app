import { requestProductQualityPdf } from "../../pdf/pdf-service.client.js";
import type { ProductQualityReportDto } from "./product-quality.validator.js";

export async function generateProductQualityPdfBuffer(
  report: ProductQualityReportDto,
): Promise<Buffer> {
  return requestProductQualityPdf({
    arrivalTime: report.arrivalTime || undefined,
    buyer: report.buyer,
    buyerContacted: report.buyerContacted,
    date: report.date,
    lot: report.lot,
    notes: report.notes,
    photos: report.photos,
    product: report.product,
    quality: report.quality,
    quantity: report.quantity,
    repackAuthorized: report.repackAuthorized,
    responsable: report.responsable,
    returnMade: report.returnMade,
    returnNumber: report.returnNumber,
    returnValue: report.returnValue,
    reviewedBoxes: report.reviewedBoxes,
    totalBoxes: report.totalBoxes,
    vendor: report.vendor,
  });
}
