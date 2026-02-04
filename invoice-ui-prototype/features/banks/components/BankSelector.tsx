"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBanks } from "../hooks/useBanks";

interface BankSelectorProps {
  value?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function BankSelector({ value, onChange, disabled }: BankSelectorProps) {
  const { data, isLoading } = useBanks({ page: 1, search: undefined });

  const banks = data?.data ?? [];
  const valueStr = value != null ? String(value) : undefined;

  return (
    <Select
      value={valueStr}
      onValueChange={(val) => onChange(Number(val))}
      disabled={disabled || isLoading}
    >
      <SelectTrigger>
        <SelectValue placeholder="Select bank..." />
      </SelectTrigger>
      <SelectContent>
        {banks.map((bank) => (
          <SelectItem
            key={bank.BId}
            value={String(bank.BId)}
          >
            {bank.BNombre}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
