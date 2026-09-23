"use client";

import { formatDisplayDate, type ProductQualityForm } from "../types";

interface QualityPreviewProps {
  form: ProductQualityForm;
  photos: string[];
}

export function QualityPreview({ form, photos }: QualityPreviewProps) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        Document preview
      </p>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-emerald-800/30 pb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-cima.png"
            alt="CIMA Produce Inc."
            className="h-10 w-auto object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          <strong className="text-base tracking-wide text-emerald-800">
            QUALITY REPORT
          </strong>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2.5 rounded-md bg-muted/60 p-3 text-[11px] uppercase tracking-wide text-muted-foreground sm:grid-cols-3">
          <span>
            Fecha
            <b className="mt-0.5 block text-sm normal-case tracking-normal text-foreground">
              {formatDisplayDate(form.date)}
            </b>
          </span>
          <span>
            Llegada
            <b className="mt-0.5 block text-sm normal-case tracking-normal text-foreground">
              {form.arrivalTime || "—"}
            </b>
          </span>
          <span>
            LOT/PO
            <b className="mt-0.5 block text-sm normal-case tracking-normal text-foreground">
              {form.lot || "—"}
            </b>
          </span>
          <span>
            Responsable
            <b className="mt-0.5 block text-sm normal-case tracking-normal text-foreground">
              {form.responsable || "—"}
            </b>
          </span>
          <span>
            Vendor
            <b className="mt-0.5 block text-sm normal-case tracking-normal text-foreground">
              {form.vendor || "—"}
            </b>
          </span>
          <span>
            Buyer
            <b className="mt-0.5 block text-sm normal-case tracking-normal text-foreground">
              {form.buyer || "—"}
            </b>
          </span>
        </div>

        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-800">
          Inspection
        </p>
        <p className="text-base font-semibold">
          {form.product || "Product name"}
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
          {form.notes || "Add notes to see them in the report."}
        </p>

        {photos.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
            {photos.map((photo, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${index}-${photo.slice(0, 20)}`}
                src={photo}
                alt={`Preview ${index + 1}`}
                className="aspect-square rounded border object-cover"
              />
            ))}
          </div>
        )}

        <div className="mt-4 space-y-1.5 rounded-md border p-3 text-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Quality checklist
          </p>
          <p>¿Se contactó al Buyer? {form.buyerContacted.toUpperCase()}</p>
          <p>¿Se realizó algún return? {form.returnMade.toUpperCase()}</p>
          <p>¿Se autorizó Repack? {form.repackAuthorized.toUpperCase()}</p>
          <p>Return #: {form.returnNumber || "0"}</p>
        </div>

        <div className="mt-3 space-y-1.5 rounded-md border p-3 text-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Products
          </p>
          <p>Producto: {form.product || "—"}</p>
          <p>Total Bxs: {form.totalBoxes || "0"}</p>
          <p>Revisadas: {form.reviewedBoxes || "0"}</p>
          <p>Calidad: {form.quality || "—"}</p>
          <p>
            Return: {form.returnValue || "—"} · QNT: {form.quantity || "0"}
          </p>
        </div>

        <p className="mt-4 border-t pt-2 text-center text-xs text-muted-foreground">
          CIMA Produce Inc. · Reporte de calidad
        </p>
      </div>
    </div>
  );
}
