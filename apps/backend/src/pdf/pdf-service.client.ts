interface RequestPdfOptions {
  endpoint: string;
  payload: unknown;
}

const DEFAULT_TIMEOUT_MS = 20_000;
const DEFAULT_MAX_ATTEMPTS = 2;

export class PdfServiceError extends Error {
  constructor(
    message: string,
    readonly details?: {
      responseText?: string;
      statusCode?: number;
    },
  ) {
    super(message);
    this.name = "PdfServiceError";
  }
}

function getRequiredEnv(
  name: "PDF_SERVICE_SECRET" | "PDF_SERVICE_URL",
): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new PdfServiceError(`${name} is not configured`);
  }
  return value;
}

function getTimeoutMs(): number {
  const raw = Number(process.env.PDF_SERVICE_TIMEOUT_MS);
  if (!Number.isFinite(raw) || raw <= 0) return DEFAULT_TIMEOUT_MS;
  return Math.floor(raw);
}

function getMaxAttempts(): number {
  const raw = Number(process.env.PDF_SERVICE_MAX_ATTEMPTS);
  if (!Number.isFinite(raw) || raw < 1) return DEFAULT_MAX_ATTEMPTS;
  return Math.floor(raw);
}

function shouldRetry(statusCode?: number): boolean {
  if (!statusCode) return true;
  return statusCode >= 500 || statusCode === 429;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestPdf({
  endpoint,
  payload,
}: RequestPdfOptions): Promise<Buffer> {
  const serviceUrl = getRequiredEnv("PDF_SERVICE_URL");
  const serviceSecret = getRequiredEnv("PDF_SERVICE_SECRET");
  const timeoutMs = getTimeoutMs();
  const maxAttempts = getMaxAttempts();
  const url = `${serviceUrl.replace(/\/$/, "")}${endpoint}`;

  let attempt = 0;
  while (attempt < maxAttempts) {
    attempt += 1;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
          "X-PDF-Service-Key": serviceSecret,
        },
        method: "POST",
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) {
        const responseText = await response.text();
        if (attempt < maxAttempts && shouldRetry(response.status)) {
          await sleep(150 * 2 ** (attempt - 1));
          continue;
        }
        throw new PdfServiceError("PDF service request failed", {
          responseText,
          statusCode: response.status,
        });
      }

      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      clearTimeout(timeout);
      const isLastAttempt = attempt >= maxAttempts;
      if (!isLastAttempt) {
        await sleep(150 * 2 ** (attempt - 1));
        continue;
      }

      if (error instanceof PdfServiceError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new PdfServiceError(error.message);
      }
      throw new PdfServiceError("Unknown PDF service error");
    }
  }

  throw new PdfServiceError("PDF service request failed after retries");
}

export async function requestFacturaPdf(payload: unknown): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-factura", payload });
}

export async function requestDispatchOrderPdf(
  payload: unknown,
): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-dispatch-order", payload });
}

export async function requestPurchaseOrderPdf(
  payload: unknown,
): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-purchase-order", payload });
}

export async function requestStatementPdf(payload: unknown): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-statement", payload });
}

export async function requestLiquidationPdf(payload: unknown): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-liquidation", payload });
}

export async function requestProductQualityPdf(
  payload: unknown,
): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-product-quality", payload });
}

export async function requestPriceListPdf(payload: unknown): Promise<Buffer> {
  return requestPdf({ endpoint: "/generate-price-list", payload });
}
