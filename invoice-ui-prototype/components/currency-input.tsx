import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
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
  const [displayValue, setDisplayValue] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Función para formatear número a formato español (comas para decimales, puntos para miles)
  const formatToDisplay = (num: number): string => {
    if (num === 0) return "";

    // Convertir a string con 2 decimales
    const numStr = num.toFixed(2);

    // Separar parte entera y decimal
    const [integerPart, decimalPart] = numStr.split(".");

    // Formatear parte entera con puntos para miles
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    // Retornar con coma para decimales
    return `${formattedInteger},${decimalPart}`;
  };

  // Función para parsear el valor de entrada a número
  const parseFromDisplay = (displayStr: string): number => {
    if (!displayStr.trim()) return 0;

    // Reemplazar coma por punto para el parsing
    const normalizedStr = displayStr.replace(/\./g, "").replace(",", ".");

    const parsed = parseFloat(normalizedStr);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Función para agregar separadores de miles solo a la parte entera
  const addThousandSeparators = (value: string): string => {
    // Si el valor termina en coma, no procesar para permitir escribir decimales
    if (value.endsWith(",")) {
      const integerPart = value.slice(0, -1);
      const formattedInteger = integerPart.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        "."
      );
      return `${formattedInteger},`;
    }

    // Separar parte entera y decimal
    const parts = value.split(",");
    let integerPart = parts[0];
    const decimalPart = parts[1] || "";

    // Remover puntos existentes de la parte entera
    integerPart = integerPart.replace(/\./g, "");

    // Agregar separadores de miles solo a la parte entera
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    // Reconstruir el valor
    if (decimalPart) {
      return `${integerPart},${decimalPart}`;
    }
    return integerPart;
  };

  // Actualizar display value solo cuando no está en modo edición
  useEffect(() => {
    if (!isEditing) {
      setDisplayValue(formatToDisplay(value));
    }
  }, [value, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Permitir solo números, comas, puntos y espacios
    const sanitizedValue = inputValue.replace(/[^\d.,\s]/g, "");

    // Validar formato (máximo una coma)
    const commaCount = (sanitizedValue.match(/,/g) || []).length;
    if (commaCount > 1) return;

    // Agregar separadores de miles mientras se escribe
    const formattedValue = addThousandSeparators(sanitizedValue);
    setDisplayValue(formattedValue);

    // Parsear y actualizar el valor numérico
    const numericValue = parseFromDisplay(formattedValue);

    // Validar límites
    if (min !== undefined && numericValue < min) return;
    if (max !== undefined && numericValue > max) return;

    onChange(numericValue);
  };

  const handleBlur = () => {
    setIsEditing(false);
    // Formatear correctamente al perder el foco
    const numericValue = parseFromDisplay(displayValue);
    setDisplayValue(formatToDisplay(numericValue));
    onChange(numericValue);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsEditing(true);
    // Seleccionar todo el texto al hacer focus
    e.target.select();
  };

  return (
    <div className="relative">
      <Input
        ref={inputRef}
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
