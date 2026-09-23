"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ProductQualityForm, YesNo } from "../types";
import { PhotoUploader } from "./PhotoUploader";

interface QualityEditorProps {
  form: ProductQualityForm;
  photos: string[];
  isAddingPhotos: boolean;
  onUpdateField: <K extends keyof ProductQualityForm>(
    key: K,
    value: ProductQualityForm[K],
  ) => void;
  onSetYesNo: (
    key: "buyerContacted" | "returnMade" | "repackAuthorized",
    value: YesNo,
  ) => void;
  onAddPhotos: (files: FileList) => void;
  onRemovePhoto: (index: number) => void;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function YesNoSelect({
  value,
  onChange,
}: {
  value: YesNo;
  onChange: (value: YesNo) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as YesNo)}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Sí">Sí</SelectItem>
        <SelectItem value="No">No</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function QualityEditor({
  form,
  photos,
  isAddingPhotos,
  onUpdateField,
  onSetYesNo,
  onAddPhotos,
  onRemovePhoto,
}: QualityEditorProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold">CIMA template</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Logo and structure are preserved on every report.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Product">
          <Input
            value={form.product}
            onChange={(e) => onUpdateField("product", e.target.value)}
            placeholder="e.g. Lime Persian 175 Ct Box"
          />
        </Field>
        <Field label="Date">
          <Input
            type="date"
            value={form.date}
            onChange={(e) => onUpdateField("date", e.target.value)}
          />
        </Field>
        <Field label="Arrival time">
          <Input
            value={form.arrivalTime}
            onChange={(e) => onUpdateField("arrivalTime", e.target.value)}
            placeholder="e.g. 4:15 p.m."
          />
        </Field>
        <Field label="LOT / PO">
          <Input
            value={form.lot}
            onChange={(e) => onUpdateField("lot", e.target.value)}
            placeholder="e.g. 127308"
          />
        </Field>
        <Field label="Responsible">
          <Input
            value={form.responsable}
            onChange={(e) => onUpdateField("responsable", e.target.value)}
            placeholder="Inspector name"
          />
        </Field>
        <Field label="Vendor">
          <Input
            value={form.vendor}
            onChange={(e) => onUpdateField("vendor", e.target.value)}
            placeholder="Vendor name"
          />
        </Field>
        <Field label="Buyer">
          <Input
            value={form.buyer}
            onChange={(e) => onUpdateField("buyer", e.target.value)}
            placeholder="Buyer name"
          />
        </Field>
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Quality checklist
        </Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Buyer contacted?">
            <YesNoSelect
              value={form.buyerContacted}
              onChange={(v) => onSetYesNo("buyerContacted", v)}
            />
          </Field>
          <Field label="Return made?">
            <YesNoSelect
              value={form.returnMade}
              onChange={(v) => onSetYesNo("returnMade", v)}
            />
          </Field>
          <Field label="Repack authorized?">
            <YesNoSelect
              value={form.repackAuthorized}
              onChange={(v) => onSetYesNo("repackAuthorized", v)}
            />
          </Field>
          <Field label="Return #">
            <Input
              value={form.returnNumber}
              onChange={(e) => onUpdateField("returnNumber", e.target.value)}
              inputMode="numeric"
            />
          </Field>
        </div>
      </div>

      <div className="space-y-3 rounded-lg border p-4">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Products
        </Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Total boxes">
            <Input
              value={form.totalBoxes}
              onChange={(e) => onUpdateField("totalBoxes", e.target.value)}
              inputMode="numeric"
            />
          </Field>
          <Field label="Reviewed">
            <Input
              value={form.reviewedBoxes}
              onChange={(e) => onUpdateField("reviewedBoxes", e.target.value)}
              inputMode="numeric"
            />
          </Field>
          <Field label="Quality">
            <Input
              value={form.quality}
              onChange={(e) => onUpdateField("quality", e.target.value)}
              placeholder="e.g. Some pieces with issues"
            />
          </Field>
          <Field label="Return">
            <Input
              value={form.returnValue}
              onChange={(e) => onUpdateField("returnValue", e.target.value)}
            />
          </Field>
          <Field label="QNT">
            <Input
              value={form.quantity}
              onChange={(e) => onUpdateField("quantity", e.target.value)}
              inputMode="numeric"
            />
          </Field>
        </div>
      </div>

      <Field label="Inspector notes">
        <Textarea
          value={form.notes}
          onChange={(e) => onUpdateField("notes", e.target.value)}
          rows={4}
          placeholder="Describe condition, defects, maturity…"
        />
      </Field>

      <PhotoUploader
        photos={photos}
        isAdding={isAddingPhotos}
        onAdd={onAddPhotos}
        onRemove={onRemovePhoto}
      />
    </div>
  );
}
