export type YesNo = "Sí" | "No";

export type ProductQualityForm = {
  product: string;
  date: string;
  arrivalTime: string;
  lot: string;
  responsable: string;
  vendor: string;
  buyer: string;
  buyerContacted: YesNo;
  returnMade: YesNo;
  repackAuthorized: YesNo;
  returnNumber: string;
  totalBoxes: string;
  reviewedBoxes: string;
  quality: string;
  returnValue: string;
  quantity: string;
  notes: string;
};

export type ProductQualityRecipient = {
  id: number;
  email: string;
};

export type ProductQualityReportPayload = ProductQualityForm & {
  photos: string[];
};

export type SendProductQualityPayload = ProductQualityReportPayload & {
  recipients: string[];
};

export type SendProductQualityResponse = {
  message: string;
  to: string[];
};

function todayIsoDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function defaultProductQualityForm(): ProductQualityForm {
  return {
    product: "",
    date: todayIsoDate(),
    arrivalTime: "",
    lot: "",
    responsable: "",
    vendor: "",
    buyer: "",
    buyerContacted: "No",
    returnMade: "No",
    repackAuthorized: "No",
    returnNumber: "0",
    totalBoxes: "",
    reviewedBoxes: "",
    quality: "",
    returnValue: "No",
    quantity: "0",
    notes: "",
  };
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function buildReportPayload(
  form: ProductQualityForm,
  photos: string[],
): ProductQualityReportPayload {
  return { ...form, photos };
}

export function buildSendPayload(
  form: ProductQualityForm,
  photos: string[],
  recipients: ProductQualityRecipient[],
): SendProductQualityPayload {
  return {
    ...buildReportPayload(form, photos),
    recipients: recipients.map((r) => r.email),
  };
}

/** Downscale and compress an image file to a JPEG data URL (max edge 1200px). */
export function compressImageToDataUrl(
  file: File,
  maxEdge = 1200,
  quality = 0.72,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Failed to decode image"));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
