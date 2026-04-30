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
import { PhoneInputField } from "@/components/phone-input/phone-input";
import { PhoneHelp } from "@/components/phone-input/phone-help";
import { CreateSupplierData } from "../supplier-form-schema";

interface ContactFieldsProps {
  control: Control<CreateSupplierData>;
  isLoading?: boolean;
}

export function ContactFields({
  control,
  isLoading = false,
}: ContactFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Phone 1 */}
        <FormField
          control={control}
          name="MPTelefono1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Main Phone *</FormLabel>
              <FormControl>
                <PhoneInputField
                  value={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Ej: +57 301 123 4567"
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
              <PhoneHelp />
            </FormItem>
          )}
        />

        {/* Phone 2 */}
        <FormField
          control={control}
          name="MPTelefono2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone 2</FormLabel>
              <FormControl>
                <PhoneInputField
                  value={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Ej: +57 301 123 4567"
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
              <PhoneHelp />
            </FormItem>
          )}
        />

        {/* Email 1 */}
        <FormField
          control={control}
          name="MPCorreo1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Main Email *</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  disabled={isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Email 2 */}
        <FormField
          control={control}
          name="MPCorreo2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email 2</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  disabled={isLoading}
                  {...field}
                  value={field.value ?? ""}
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
