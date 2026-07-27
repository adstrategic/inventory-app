# Liquidation PDF Titles & Negative Balance — Design

**Date:** 2026-07-27  
**Status:** Approved for planning  
**Scope:** Liquidation PDF header titles (partial / closed / left to arrive) and red Grand Total when negative.

## Problem

The liquidation PDF already shows a partial-liquidation subtitle when the lot still holds stock (`boxesLeft > 0`). It does not:

1. Tell the reader how many PO boxes are still expected to arrive (`ordered − arrived`).
2. Label a fully complete liquidation as closed.
3. Highlight a negative Grand Total in the BALANCE section.

## Goals

- Surface **boxes left to arrive** when that quantity is positive.
- Show **Closed liquidation** only when the lot is fully liquidated *and* the PO has nothing left to arrive.
- Color the BALANCE **Grand Total** amount red when negative.
- Keep a single source of truth for the arrive remaining figure on liquidation data (usable beyond the PDF later).

## Non-goals

- Changing how `boxesLeft` (kardex stock) is calculated.
- Changing when liquidation notes are editable (stays `boxesLeft === 0` only).
- Red styling for any amount other than Grand Total.
- Database migrations.

## Approach

Add `boxesLeftToArrive` to liquidation domain data and the PDF payload. Drive header titles and Grand Total styling in `liquidation-html.ts` from that field plus existing `boxesLeft` / `grandTotal`.

## Title rules

| Condition | Header |
|-----------|--------|
| `boxesLeft > 0` | **Partial liquidation: N boxes left** |
| `boxesLeft > 0` and `boxesLeftToArrive > 0` | Same title + subtitle **N boxes left to arrive** |
| `boxesLeft === 0` and `boxesLeftToArrive > 0` | Subtitle only: **N boxes left to arrive** (no partial title) |
| `boxesLeft === 0` and `boxesLeftToArrive === 0` | **Closed liquidation** |

Definitions:

- `boxesLeft` — existing kardex stock for the lot (unchanged).
- `boxesLeftToArrive` — `max(0, round2(Σ ordered − Σ arrived))`, where ordered is sum of MAIN PO line quantities (`POUCantidad`) and arrived is sum of package-list line quantities linked via `PLUPurchaseOrderUId`. Over-receive (negative remaining) is treated as `0` for titles; the subtitle is omitted when `boxesLeftToArrive === 0`.

## Negative balance

- Only the **Grand Total** amount cell in the BALANCE section turns red when `grandTotal < 0`.
- Positive and zero Grand Totals keep the current styling.
- Format stays `-$X,XXX.XX` (existing `formatCurrency` behavior).

## Data & plumbing

1. **`LiquidationData`** (`liquidation.service.ts`): add `boxesLeftToArrive: number`. Compute it inside `getLiquidationData` using the same receipt rollup pattern as the frontend PO detail (`ordered − arrived` per line, then sum positive total clamped at 0).
2. **GET liquidation JSON**: includes the new field automatically via the existing data return.
3. **`LiquidationPdfPayload`** (`pdf-contracts.ts` + pdf-service Zod schema): add `boxesLeftToArrive`.
4. **`buildLiquidationPdfPayload`**: map the field through.
5. **`buildLiquidationHtml`**: implement title rules and negative Grand Total class.
6. **Frontend `ServerLiquidation` type**: add `boxesLeftToArrive` for typed JSON (visuals still come from the PDF iframe).

## PDF presentation

- Main title uses the existing `.subtitle` style (centered, bold).
- “Left to arrive” is a second line under the main title (or alone when there is no main title), slightly smaller / normal weight so it reads as a subtitle.
- Closed title uses the same visual weight as today’s partial title.
- Negative Grand Total: CSS class on the amount cell only (e.g. `#c00`).

## Verification

- Partial with stock and remaining arrivals → two header lines.
- Stock cleared, PO incomplete → “left to arrive” only.
- Fully received and no stock → “Closed liquidation”.
- Over-received PO with stock → partial title, no arrive subtitle.
- Negative `grandTotal` → red Grand Total amount; non-negative unchanged.

## Out of scope follow-ups

- Exposing closed/partial status badges in the liquidations list UI.
- Aligning notes editability with the closed title rule (would require `boxesLeftToArrive === 0` as well).
