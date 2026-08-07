import React from "react";
import { MONO_FONT_STYLE, formatMoney } from "./formatters";

/** Monospace currency cell — the numeric treatment used in both dashboards. */
export function MonoMoney({ value }: { value: number }) {
  return <span style={MONO_FONT_STYLE}>{formatMoney(value)}</span>;
}
