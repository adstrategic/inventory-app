"use client";

import { useEffect } from "react";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Loader2, CalendarIcon } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { UseFormReturn } from "react-hook-form";
import type { PaymentFormData } from "../schemas/mov-cxc-schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toDateOnly } from "@/lib/dateUtils";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";
import { BankSelector } from "@/features/banks";

interface PaymentFormProps {
  form: UseFormReturn<PaymentFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  invoiceCreatedAt?: Date | null;
}

export function PaymentForm({
  form,
  onSubmit,
  onCancel,
  isLoading = false,
  invoiceCreatedAt,
}: PaymentFormProps) {
  const selectedPaymentType = form.watch("MCTipoPago");

  // Clear payment details and errors when payment type changes
  useEffect(() => {
    // Reset all payment detail fields to undefined
    form.setValue("walletDetails", undefined, { shouldValidate: false });
    form.setValue("creditCardDetails", undefined, { shouldValidate: false });
    form.setValue("transferDetails", undefined, { shouldValidate: false });
    form.setValue("checkDetails", undefined, { shouldValidate: false });

    // Clear any existing errors for payment details
    form.clearErrors("walletDetails");
    form.clearErrors("creditCardDetails");
    form.clearErrors("transferDetails");
    form.clearErrors("checkDetails");
  }, [selectedPaymentType, form]);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Amount */}
        <FormField
          control={form.control}
          name="MCValor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  disabled={isLoading}
                  placeholder="0,00"
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  prefix="$"
                  customInput={Input}
                  {...numericFormatSelectAllIfZero(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Payment Type */}
        <FormField
          control={form.control}
          name="MCTipoPago"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Payment Type *</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment type..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {/* Simple types */}
                  <SelectItem value="CONTADO">Cash</SelectItem>
                  <SelectItem value="CANJE">Exchange</SelectItem>
                  <SelectItem value="CREDITO">Credit</SelectItem>
                  {/* Detailed types */}
                  <SelectItem value="WALLET">Digital Wallet</SelectItem>
                  <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                  <SelectItem value="TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CHECK">Check</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Document Number */}
        <FormField
          control={form.control}
          name="MCNroDocumento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Document Number *</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Enter document number..."
                  disabled={isLoading}
                  {...field}
                  onChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="MCDescripcion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter description..."
                  disabled={isLoading}
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Date of Registration */}
        <FormField
          control={form.control}
          name="MCFecha"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date of Registration *</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground",
                      )}
                      disabled={isLoading}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={(date) => date && field.onChange(date)}
                    disabled={(date) => {
                      const d = toDateOnly(new Date(date));
                      const today = toDateOnly(new Date());
                      if (invoiceCreatedAt != null) {
                        const invDate = toDateOnly(invoiceCreatedAt);
                        return d < invDate || d > today;
                      }
                      return d > today || d < new Date("1900-01-01");
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Conditional: Wallet Details */}
        {selectedPaymentType === "WALLET" && (
          <div
            className={cn(
              "space-y-4 p-4 border rounded-lg bg-muted/50",
              form.formState.errors.walletDetails && "border-destructive",
            )}
          >
            <h4 className="font-medium text-sm">Wallet Details</h4>
            {/* Section-level error message */}
            {form.formState.errors.walletDetails &&
              typeof form.formState.errors.walletDetails === "object" &&
              "message" in form.formState.errors.walletDetails && (
                <p className="text-sm font-medium text-destructive">
                  {String(form.formState.errors.walletDetails.message)}
                </p>
              )}
            <FormField
              control={form.control}
              name="walletDetails.WPBancoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank *</FormLabel>
                  <FormControl>
                    <BankSelector
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="walletDetails.WPNombreWallet"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Wallet Name *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Zelle, Nequi..."
                      disabled={isLoading}
                      {...field}
                      onChange={field.onChange}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="walletDetails.WPTelefonoOClave"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number or Key *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter phone or key..."
                      disabled={isLoading}
                      {...field}
                      onChange={field.onChange}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Conditional: Credit Card Details */}
        {selectedPaymentType === "CREDIT_CARD" && (
          <div
            className={cn(
              "space-y-4 p-4 border rounded-lg bg-muted/50",
              form.formState.errors.creditCardDetails && "border-destructive",
            )}
          >
            <h4 className="font-medium text-sm">Credit Card Details</h4>
            {/* Section-level error message */}
            {form.formState.errors.creditCardDetails &&
              typeof form.formState.errors.creditCardDetails === "object" &&
              "message" in form.formState.errors.creditCardDetails && (
                <p className="text-sm font-medium text-destructive">
                  {String(form.formState.errors.creditCardDetails.message)}
                </p>
              )}
            <FormField
              control={form.control}
              name="creditCardDetails.CCPBancoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank *</FormLabel>
                  <FormControl>
                    <BankSelector
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="creditCardDetails.CCPMarca"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card Brand *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select card brand..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="VISA">Visa</SelectItem>
                      <SelectItem value="MASTERCARD">Mastercard</SelectItem>
                      <SelectItem value="AMEX">American Express</SelectItem>
                      <SelectItem value="DISCOVER">Discover</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="creditCardDetails.CCPUltimos4Digitos"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last 4 Digits *</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="1234"
                      maxLength={4}
                      disabled={isLoading}
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        if (value.length <= 4) {
                          field.onChange(value);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Conditional: Transfer Details */}
        {selectedPaymentType === "TRANSFER" && (
          <div
            className={cn(
              "space-y-4 p-4 border rounded-lg bg-muted/50",
              form.formState.errors.transferDetails && "border-destructive",
            )}
          >
            <h4 className="font-medium text-sm">Transfer Details</h4>
            {/* Section-level error message */}
            {form.formState.errors.transferDetails &&
              typeof form.formState.errors.transferDetails === "object" &&
              "message" in form.formState.errors.transferDetails && (
                <p className="text-sm font-medium text-destructive">
                  {String(form.formState.errors.transferDetails.message)}
                </p>
              )}
            <FormField
              control={form.control}
              name="transferDetails.TPBancoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank *</FormLabel>
                  <FormControl>
                    <BankSelector
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="transferDetails.TPTipoCuenta"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Type *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account type..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="CHECKING">Checking</SelectItem>
                      <SelectItem value="SAVINGS">Savings</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="transferDetails.TPNumeroCuenta"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter account number..."
                      disabled={isLoading}
                      {...field}
                      onChange={field.onChange}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Conditional: Check Details */}
        {selectedPaymentType === "CHECK" && (
          <div
            className={cn(
              "space-y-4 p-4 border rounded-lg bg-muted/50",
              form.formState.errors.checkDetails && "border-destructive",
            )}
          >
            <h4 className="font-medium text-sm">Check Details</h4>
            {/* Section-level error message */}
            {form.formState.errors.checkDetails &&
              typeof form.formState.errors.checkDetails === "object" &&
              "message" in form.formState.errors.checkDetails && (
                <p className="text-sm font-medium text-destructive">
                  {String(form.formState.errors.checkDetails.message)}
                </p>
              )}
            <FormField
              control={form.control}
              name="checkDetails.CHPBancoId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank *</FormLabel>
                  <FormControl>
                    <BankSelector
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="checkDetails.CHPNumeroCheque"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Check Number *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter check number..."
                      disabled={isLoading}
                      {...field}
                      onChange={field.onChange}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="checkDetails.CHPFechaCheque"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Check Date *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                          disabled={isLoading}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="min-w-[120px]">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Register Payment
          </Button>
        </div>
      </form>
    </Form>
  );
}
