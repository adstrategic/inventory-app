"use client";

import { Control } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateSupplierData } from "../supplier-form-schema";

interface BusinessTermsFieldsProps {
  control: Control<CreateSupplierData>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function BusinessTermsFields({
  control,
  isLoading = false,
  mode,
}: BusinessTermsFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Retention */}
        <FormField
          control={control}
          name="MPRetencion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Retention</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value}
                disabled={isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Retention applies?" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="NO">No</SelectItem>
                  <SelectItem value="SI">Yes</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Supplier Number */}
        <FormField
          control={control}
          name="MPNro"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Supplier Number *</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Ej: 103105247896"
                  disabled={isLoading || mode === "edit"}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
