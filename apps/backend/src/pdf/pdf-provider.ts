export type PdfDocumentType = "dispatch" | "factura" | "statement";
export type PdfProvider = "pdfmake" | "service";

function normalizeProvider(value: string | undefined): PdfProvider | undefined {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === "service" || normalized === "pdfmake") {
    return normalized;
  }
  return undefined;
}

export function getPdfProvider(documentType: PdfDocumentType): PdfProvider {
  const byDocument = normalizeProvider(
    process.env[
      `PDF_PROVIDER_${documentType.toUpperCase()}` as
        | "PDF_PROVIDER_DISPATCH"
        | "PDF_PROVIDER_FACTURA"
        | "PDF_PROVIDER_STATEMENT"
    ],
  );
  if (byDocument) return byDocument;

  const global = normalizeProvider(process.env.PDF_PROVIDER);
  return global ?? "pdfmake";
}
