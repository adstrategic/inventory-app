"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps {
  value: number;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: string;
  required?: boolean;
  min?: number;
  max?: number;
  disabled?: boolean;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  placeholder = "0,00",
  className,
  error,
  required = false,
  min = 0,
  max,
  disabled = false,
}) => {
  console.log("value", value);
  // Format number to display string (e.g., 5000000.25 -> "5.000.000,25")
  const formatToDisplay = (num: number | undefined): string => {
    console.log("num", num);
    if (num !== 0 && !num) return "";
    // Always format, including 0 -> "0,00"
    const numStr = num.toFixed(2);
    const [integerPart, decimalPart] = numStr.split(".");

    // Add thousand separators (dots) to integer part
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `${formattedInteger},${decimalPart}`;
  };

  // Parse display string to number (e.g., "5.000.000,25" -> 5000000.25)
  const parseFromDisplay = (displayStr: string): number => {
    if (!displayStr.trim()) return 0;

    // Remove thousand separators (dots) and replace comma with dot for decimal
    const normalizedStr = displayStr.replace(/\./g, "").replace(",", ".");
    const parsed = parseFloat(normalizedStr);

    return isNaN(parsed) ? 0 : parsed;
  };

  // Format value while typing (add thousand separators)
  const formatWhileTyping = (inputValue: string): string => {
    // If value ends with comma, format integer part only
    if (inputValue.endsWith(",")) {
      const integerPart = inputValue.slice(0, -1).replace(/\./g, "");
      const formattedInteger = integerPart.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        "."
      );
      return `${formattedInteger},`;
    }

    // Split integer and decimal parts
    const parts = inputValue.split(",");
    let integerPart = parts[0].replace(/\./g, "");
    const decimalPart = parts[1] || "";

    // Add thousand separators to integer part
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    // Reconstruct value
    return decimalPart ? `${integerPart},${decimalPart}` : integerPart;
  };

  // Initialize display value from prop
  const [displayValue, setDisplayValue] = useState(() =>
    formatToDisplay(value)
  );
  const isFocusedRef = useRef(false);

  // Sync display value when external value changes (e.g., form reset)
  // Only sync when input is not focused to avoid interrupting user typing
  useEffect(() => {
    if (!isFocusedRef.current) {
      setDisplayValue(formatToDisplay(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    if (inputValue === "") {
      onChange("");
      return;
    }

    // Allow only digits, comma, and dots
    const sanitizedValue = inputValue.replace(/[^\d.,]/g, "");

    // Validate format (max one comma)
    const commaCount = (sanitizedValue.match(/,/g) || []).length;
    if (commaCount > 1) return;

    // Format while typing
    const formattedValue = formatWhileTyping(sanitizedValue);
    setDisplayValue(formattedValue);

    // Parse and update numeric value
    const numericValue = parseFromDisplay(formattedValue);
    onChange(numericValue.toString());
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    // Normalize format on blur (ensure proper formatting)
    const numericValue = parseFromDisplay(displayValue);
    setDisplayValue(formatToDisplay(numericValue));
    onChange(numericValue.toString());
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    isFocusedRef.current = true;
    // Select all text for easy replacement
    e.target.select();
  };

  return (
    <div className="relative">
      <Input
        type="text"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder={placeholder}
        className={cn(
          "pr-8",
          error && "border-red-500 focus-visible:ring-red-500",
          className
        )}
        required={required}
        disabled={disabled}
      />
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
        <span className="text-gray-500 text-sm">USD</span>
      </div>
    </div>
  );
};
