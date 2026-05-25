import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WATERMARK_FILENAME = "logocimaverde.png";

let cachedWatermarkDataUrl: string | undefined;

export function getWatermarkDataUrl(): string {
  if (cachedWatermarkDataUrl === undefined) {
    const watermarkPath = path.join(__dirname, "assets", WATERMARK_FILENAME);
    const base64 = readFileSync(watermarkPath).toString("base64");
    cachedWatermarkDataUrl = `data:image/png;base64,${base64}`;
  }
  return cachedWatermarkDataUrl;
}

/** Centered grey watermark behind document content (uses logocimaverde.png). */
export function getWatermarkStyles(): string {
  const url = getWatermarkDataUrl();
  return `
      body {
        position: relative;
      }
      body::before {
        content: "";
        position: fixed;
        inset: 0;
        background-image: url("${url}");
        background-repeat: no-repeat;
        background-position: center;
        background-size: 70% auto;
        filter: grayscale(1);
        opacity: 0.12;
        z-index: 0;
        pointer-events: none;
      }
      .pdf-content {
        position: relative;
        z-index: 1;
      }
  `;
}
