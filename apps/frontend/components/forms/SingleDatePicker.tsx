"use client";

import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";

import { cn, formatearFecha } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface SingleDatePickerProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof Button>,
    "value" | "onChange"
  > {
  /** `null` is accepted so an optional date field can hold "not set". */
  value: Date | null | undefined;
  /** Fired with the picked day. Never fires with `undefined` — see `required` below. */
  onChange: (date: Date) => void;
  /** First selectable day. */
  fromDate?: Date;
  /** Last selectable day. */
  toDate?: Date;
  /** Month the calendar opens on. Defaults to the selected day. */
  defaultMonth?: Date;
  /** Day-level matcher for days to grey out inside the range. */
  disabledDates?: Matcher | Matcher[];
  placeholder?: string;
  /** How the picked day is rendered on the trigger. */
  formatValue?: (date: Date) => string;
  /**
   * Supply for an OPTIONAL date, to render a clear button under the calendar.
   * The button is the only way to empty the field: `required` stays on, so a
   * click on the selected day re-selects it rather than silently clearing —
   * clearing stays an explicit, labelled action instead of a hidden gesture.
   */
  onClear?: () => void;
  clearLabel?: string;
}

/**
 * Trigger + popover + calendar for a single required date.
 *
 * Wraps react-day-picker's single mode, which by default treats a click on the
 * already-selected day as a DESELECT and calls `onSelect(undefined)`:
 *
 *     if (activeModifiers.selected && !initialProps.required) {
 *       initialProps.onSelect?.(undefined, day, ...);
 *
 * On a required field that is pure damage — clicking the day the form already
 * defaulted to empties it, and the field then fails validation ("Invalid date"
 * under `z.coerce.date`, the `required_error` under `z.date`). Passing
 * `required` makes react-day-picker re-select instead of clearing, and the
 * `onSelect` guard below holds the invariant even if that prop is ever dropped.
 */
export const SingleDatePicker = React.forwardRef<
  HTMLButtonElement,
  SingleDatePickerProps
>(function SingleDatePicker(
  {
    value,
    onChange,
    fromDate,
    toDate,
    defaultMonth,
    disabledDates,
    placeholder = "Select date",
    formatValue = (date) => formatearFecha(date),
    onClear,
    clearLabel = "Clear",
    className,
    disabled,
    ...buttonProps
  },
  ref,
) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          {...buttonProps}
          ref={ref}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full pl-3 text-left font-normal",
            !value && "text-muted-foreground",
            className,
          )}
        >
          {value ? formatValue(value) : <span>{placeholder}</span>}
          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          required
          selected={value ?? undefined}
          onSelect={(date) => {
            if (!date) return;
            onChange(date);
            // Picking a day is the whole point of the popover; leaving it open
            // makes the choice feel unregistered.
            setOpen(false);
          }}
          fromDate={fromDate}
          toDate={toDate}
          defaultMonth={defaultMonth ?? value ?? undefined}
          disabled={disabledDates}
          initialFocus
        />
        {onClear && value && (
          <div className="p-2 border-t">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="w-full"
              onClick={() => {
                onClear();
                setOpen(false);
              }}
            >
              {clearLabel}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
});
