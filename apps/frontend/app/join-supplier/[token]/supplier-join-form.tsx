"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { PhoneInputField } from "@/components/phone-input/phone-input";
import { PhoneHelp } from "@/components/phone-input/phone-help";
import { Loader2, Info } from "lucide-react";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import {
  joinSupplierFormSchema,
  type JoinSupplierFormData,
} from "@/features/suppliers";
import { NumericFormat } from "react-number-format";

function publicApiBase(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(
    /\/$/,
    "",
  );
}

type InviteMeta = {
  organizationName: string;
  expiresAt: string;
  defaults: {
    defaultCVendedorVId: number | null;
    defaultCDiasParaVencerFactura: number;
    defaultCRecordatorioPostVencido: number;
    defaultCCupoAutorizado: number;
    defaultCAbonos: number;
  };
};

type InviteError = {
  status: number;
  code?: string;
  message: string;
};

export function SupplierJoinForm({ token }: { token: string }) {
  const [meta, setMeta] = useState<InviteMeta | null>(null);
  const [metaError, setMetaError] = useState<InviteError | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<JoinSupplierFormData>({
    resolver: zodResolver(joinSupplierFormSchema),
    defaultValues: {
      MPNro: "",
      MPDescripcion: "",
      MPResponsable: "",
      MPDireccion: "",
      MPCiudadId: 0,
      MPTelefono1: "",
      MPTelefono2: null,
      MPCorreo1: "",
      MPCorreo2: null,
      MPRetencion: "NO",
    },
    mode: "onTouched",
  });

  const loadMeta = useCallback(async () => {
    setLoadingMeta(true);
    setMetaError(null);
    try {
      const res = await fetch(
        `${publicApiBase()}/api/public/supplier-invites/${encodeURIComponent(token)}`,
        { credentials: "omit" },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMetaError({
          status: res.status,
          code: body.code,
          message: body.message || "Could not load registration link.",
        });
        setMeta(null);
        return;
      }
      setMeta(body as InviteMeta);
    } catch {
      setMetaError({
        status: 0,
        message: "Network error. Try again later.",
      });
      setMeta(null);
    } finally {
      setLoadingMeta(false);
    }
  }, [token]);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  const onSubmit = async (data: JoinSupplierFormData) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: Record<string, unknown> = {
        MPNro: data.MPNro,
        MPDescripcion: data.MPDescripcion,
        MPResponsable: data.MPResponsable,
        MPDireccion: data.MPDireccion,
        MPCiudadId: data.MPCiudadId,
        MPTelefono1: data.MPTelefono1,
        MPTelefono2: data.MPTelefono2 ?? null,
        MPCorreo1: data.MPCorreo1,
        MPCorreo2: data.MPCorreo2 ?? null,
        MPRetencion: data.MPRetencion,
      };

      const res = await fetch(
        `${publicApiBase()}/api/public/supplier-invites/${encodeURIComponent(token)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(
          typeof body.message === "string"
            ? body.message
            : "Registration failed.",
        );
        return;
      }
      setSuccess(true);
    } catch {
      setSubmitError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMeta) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-white">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>Loading…</span>
      </div>
    );
  }

  if (metaError) {
    const isGone = metaError.status === 410;
    return (
      <Card className="mx-auto max-w-lg border-destructive/40 bg-card/95 shadow-lg backdrop-blur">
        <CardHeader>
          <CardTitle>
            {isGone ? "Link no longer valid" : "Link not found"}
          </CardTitle>
          <CardDescription>{metaError.message}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            If you need a new link, contact the company that invited you.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (success) {
    return (
      <Card className="mx-auto max-w-lg border-primary/30 bg-card/95 shadow-lg backdrop-blur">
        <CardHeader>
          <CardTitle className="text-primary">Thank you</CardTitle>
          <CardDescription>
            Your registration was submitted successfully. You can close this
            page.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!meta) {
    return null;
  }

  return (
    <Card className="mx-auto max-w-2xl border-primary/20 bg-card/95 shadow-xl backdrop-blur">
      <CardHeader className="space-y-1 border-b border-border/60 bg-primary/5">
        <CardTitle className="text-xl md:text-2xl">
          Supplier registration
        </CardTitle>
        <CardDescription className="text-base">
          <span className="font-medium text-foreground">
            {meta.organizationName}
          </span>
          <span className="block text-sm mt-1">
            Link expires {new Date(meta.expiresAt).toLocaleString()}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Legal entity
                </h3>
                <p className="text-xs text-muted-foreground">
                  Tax ID and legal names (max 30 characters for legal name and
                  street address per system limits).
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="MPNro"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Tax ID / Identification number *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: 103105247896" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="MPDescripcion"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Legal business name *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Descripción"
                          maxLength={30}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="MPResponsable"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Individual responsible name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Responsable" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Physical location
              </h3>
              <FormField
                control={form.control}
                name="MPDireccion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Physical address *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Street, number, neighborhood"
                        maxLength={30}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="MPCiudadId"
                render={({ field, fieldState }) => (
                  <CiudadSelector
                    field={{
                      value: field.value ? Number(field.value) : undefined,
                      onChange: (value) => field.onChange(value),
                    }}
                    fieldState={fieldState}
                    initialCiudad={null}
                    label="City *"
                  />
                )}
              />
            </section>

            <Separator />

            <section className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Contact
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="MPTelefono1"
                  render={({ field }) => (
                    <FormItem className="">
                      <FormLabel>Primary phone *</FormLabel>
                      <FormControl>
                        <PhoneInputField
                          value={field.value || ""}
                          onChange={field.onChange}
                          placeholder="Primary phone"
                        />
                      </FormControl>
                      <PhoneHelp />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="MPCorreo1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary email *</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="MPTelefono2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accounts payable phone (optional)</FormLabel>
                      <FormControl>
                        <PhoneInputField
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          placeholder="Optional"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="MPCorreo2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accounts payable email (optional)</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            <Separator />

            {/* <section className="space-y-2 rounded-lg border border-dashed border-muted-foreground/40 bg-muted/30 p-4">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Additional information (not saved yet)
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                ZIP codes, billing address, separate accounts payable name,
                commercial agent contacts, PACA license, years in business,
                estimated monthly sales, banking details, and trade references
                will be available in a future update. If you were asked for
                these on a paper form, you may disregard them here for now.
              </p>
            </section> */}

            {submitError && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full sm:w-auto min-h-11"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                "Submit registration"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
