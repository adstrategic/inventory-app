"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
import { Loader2, Plus, Trash2 } from "lucide-react";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import {
  joinClientFormSchema,
  type JoinClientFormData,
} from "@/features/clients/schemas/join-client-form-schema";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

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

const TOTAL_STEPS = 4;
const STEP_LABELS = [
  "Company Info",
  "Contacts",
  "Business & Bank",
  "Trade References",
];

// Fields validated when clicking Next on each step (empty = no required validation)
const STEP_REQUIRED_FIELDS: Record<number, (keyof JoinClientFormData)[]> = {
  0: [
    "CNitCedula",
    "CRazonSocial",
    "CNombreCliente",
    "CTelefono1",
    "CCorreo1",
    "CDireccion",
    "CCiudadId",
  ],
  1: [],
  2: [],
  3: [],
};

export function ClientJoinForm({ token }: { token: string }) {
  const [meta, setMeta] = useState<InviteMeta | null>(null);
  const [metaError, setMetaError] = useState<InviteError | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<JoinClientFormData>({
    resolver: zodResolver(joinClientFormSchema),
    defaultValues: {
      CNitCedula: "",
      CRazonSocial: "",
      CNombreCliente: "",
      CDireccion: "",
      CCiudadId: 0,
      CTelefono1: "",
      CTelefono2: null,
      CCorreo1: "",
      CCorreo2: null,
      CCupoAutorizado: 0,
      CPacaLicencia: null,
      CAnosEnNegocio: null,
      CFacturaDireccion: null,
      CCuentasPagaNombre: null,
      CAgenteNombre: null,
      CAgenteTelefono: null,
      CAgenteCorreo: null,
      CVentasEstimadasMes: null,
      bankRef: {
        CBRBancoNombre: "",
        CBRContactoNombre: null,
        CBRTelefono: null,
        CBRNumeroCuenta: null,
      },
      tradeRefs: [],
    },
    mode: "onTouched",
  });

  const {
    fields: tradeRefFields,
    append: appendTradeRef,
    remove: removeTradeRef,
  } = useFieldArray({ control: form.control, name: "tradeRefs" });

  const loadMeta = useCallback(async () => {
    setLoadingMeta(true);
    setMetaError(null);
    try {
      const res = await fetch(
        `${publicApiBase()}/api/public/client-invites/${encodeURIComponent(token)}`,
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
      setMetaError({ status: 0, message: "Network error. Try again later." });
      setMeta(null);
    } finally {
      setLoadingMeta(false);
    }
  }, [token]);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  const handleNext = async () => {
    const fields = STEP_REQUIRED_FIELDS[step] ?? [];
    const valid = fields.length === 0 || (await form.trigger(fields));
    if (valid) setStep((s) => s + 1);
  };

  const onSubmit = async (data: JoinClientFormData) => {
    console.log(data);
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: Record<string, unknown> = {
        CNitCedula: data.CNitCedula,
        CRazonSocial: data.CRazonSocial,
        CNombreCliente: data.CNombreCliente,
        CDireccion: data.CDireccion,
        CCiudadId: data.CCiudadId,
        CTelefono1: data.CTelefono1,
        CCorreo1: data.CCorreo1,
        CCupoAutorizado: data.CCupoAutorizado ?? 0,
      };
      if (data.CTelefono2) payload.CTelefono2 = data.CTelefono2;
      if (data.CCorreo2) payload.CCorreo2 = data.CCorreo2;
      if (data.CFacturaDireccion)
        payload.CFacturaDireccion = data.CFacturaDireccion;
      if (data.CCuentasPagaNombre)
        payload.CCuentasPagaNombre = data.CCuentasPagaNombre;
      if (data.CAgenteNombre) payload.CAgenteNombre = data.CAgenteNombre;
      if (data.CAgenteTelefono) payload.CAgenteTelefono = data.CAgenteTelefono;
      if (data.CAgenteCorreo) payload.CAgenteCorreo = data.CAgenteCorreo;
      if (data.CPacaLicencia) payload.CPacaLicencia = data.CPacaLicencia;
      if (data.CAnosEnNegocio != null)
        payload.CAnosEnNegocio = data.CAnosEnNegocio;
      if (data.CVentasEstimadasMes != null)
        payload.CVentasEstimadasMes = data.CVentasEstimadasMes;
      if (data.bankRef?.CBRBancoNombre) payload.bankRef = data.bankRef;
      if (data.tradeRefs?.length) payload.tradeRefs = data.tradeRefs;

      const res = await fetch(
        `${publicApiBase()}/api/public/client-invites/${encodeURIComponent(token)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          body: JSON.stringify(payload),
        },
      );
      console.log(res);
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

  if (!meta) return null;

  return (
    <Card className="mx-auto max-w-2xl border-primary/20 bg-card/95 shadow-xl backdrop-blur">
      <CardHeader className="space-y-1 border-b border-border/60 bg-primary/5">
        <CardTitle className="text-xl md:text-2xl">
          Customer registration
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
        {/* Progress indicator */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            {STEP_LABELS.map((label, i) => (
              <span
                key={i}
                className={`text-xs font-medium ${i <= step ? "text-primary" : "text-muted-foreground"}`}
              >
                {label}
              </span>
            ))}
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Step {step + 1} of {TOTAL_STEPS}
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* ── Step 0: Company Information ── */}
          {step === 0 && (
            <section className="space-y-6">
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
                <Controller
                  control={form.control}
                  name="CNitCedula"
                  render={({ field, fieldState }) => (
                    <Field className="sm:col-span-2">
                      <FieldLabel>Tax ID / NIT *</FieldLabel>

                      <Input placeholder="e.g. 900123456-7" {...field} />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CRazonSocial"
                  render={({ field, fieldState }) => (
                    <Field className="sm:col-span-2">
                      <FieldLabel>Legal business name *</FieldLabel>

                      <Input
                        placeholder="Registered name"
                        maxLength={30}
                        {...field}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CNombreCliente"
                  render={({ field, fieldState }) => (
                    <Field className="sm:col-span-2">
                      <FieldLabel>Individual responsible name *</FieldLabel>

                      <Input placeholder="Full name" {...field} />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Separator />

              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Physical location
              </h3>
              <Controller
                control={form.control}
                name="CDireccion"
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel>Physical address *</FieldLabel>

                    <Input
                      placeholder="Street, number, neighborhood"
                      maxLength={30}
                      {...field}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="CCiudadId"
                render={({ field, fieldState }) => (
                  <CiudadSelector
                    field={{
                      value: field.value > 0 ? field.value : undefined,
                      onChange: (value) => field.onChange(value),
                    }}
                    fieldState={fieldState}
                    initialCiudad={null}
                    label="City *"
                  />
                )}
              />

              <Separator />

              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Primary contact
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="CTelefono1"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Primary phone *</FieldLabel>

                      <PhoneInputField
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Primary phone"
                      />

                      <PhoneHelp />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CCorreo1"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Primary email *</FieldLabel>

                      <Input type="email" {...field} />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Separator />

              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Business details (optional)
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="CPacaLicencia"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>PACA License # (optional)</FieldLabel>

                      <Input
                        placeholder="License number"
                        maxLength={30}
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CAnosEnNegocio"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Years in business (optional)</FieldLabel>

                      <Input
                        type="number"
                        min={0}
                        placeholder="e.g. 5"
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                          )
                        }
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </section>
          )}

          {/* ── Step 1: Contacts ── */}
          {step === 1 && (
            <section className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Billing address
                </h3>
                <p className="text-xs text-muted-foreground">
                  Leave blank if the same as your physical address.
                </p>
              </div>
              <Controller
                control={form.control}
                name="CFacturaDireccion"
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel>Billing address (optional)</FieldLabel>

                    <Input
                      placeholder="Street, city, state, ZIP"
                      maxLength={50}
                      {...field}
                      value={field.value ?? ""}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Separator />

              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Accounts payable contact (optional)
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="CCuentasPagaNombre"
                  render={({ field, fieldState }) => (
                    <Field className="sm:col-span-2">
                      <FieldLabel>AP contact name (optional)</FieldLabel>

                      <Input
                        placeholder="Full name"
                        maxLength={50}
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CTelefono2"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>AP phone (optional)</FieldLabel>

                      <PhoneInputField
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        placeholder="Optional"
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CCorreo2"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>AP email (optional)</FieldLabel>

                      <Input
                        type="email"
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Commercial agent (optional)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Your broker or external sales representative, if applicable.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="CAgenteNombre"
                  render={({ field, fieldState }) => (
                    <Field className="sm:col-span-2">
                      <FieldLabel>Agent name (optional)</FieldLabel>

                      <Input
                        placeholder="Full name"
                        maxLength={50}
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CAgenteTelefono"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Agent phone (optional)</FieldLabel>

                      <PhoneInputField
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        placeholder="Optional"
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CAgenteCorreo"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Agent email (optional)</FieldLabel>

                      <Input
                        type="email"
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </section>
          )}

          {/* ── Step 2: Business & Bank ── */}
          {step === 2 && (
            <section className="space-y-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Business figures (optional)
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="CVentasEstimadasMes"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>
                        Estimated sales per month (optional)
                      </FieldLabel>

                      <NumericFormat
                        value={field.value ?? ""}
                        onValueChange={(values) =>
                          field.onChange(values.floatValue ?? null)
                        }
                        placeholder="0.00"
                        thousandSeparator=","
                        decimalSeparator="."
                        decimalScale={2}
                        customInput={Input}
                        prefix="$"
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="CCupoAutorizado"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Credit limit requested (optional)</FieldLabel>

                      <NumericFormat
                        value={field.value}
                        onValueChange={(values) =>
                          field.onChange(values.floatValue ?? null)
                        }
                        placeholder="0.00"
                        thousandSeparator=","
                        decimalSeparator="."
                        decimalScale={2}
                        customInput={Input}
                        prefix="$"
                        {...numericFormatSelectAllIfZero(field.value)}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Bank reference (optional)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Your banking information for credit verification purposes
                  only. Providing a bank name is required to save this section.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="bankRef.CBRBancoNombre"
                  render={({ field, fieldState }) => (
                    <Field className="sm:col-span-2">
                      <FieldLabel>Bank name</FieldLabel>

                      <Input
                        placeholder="e.g. Wells Fargo"
                        maxLength={100}
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="bankRef.CBRContactoNombre"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Bank contact name (optional)</FieldLabel>

                      <Input
                        placeholder="Contact person"
                        maxLength={100}
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="bankRef.CBRTelefono"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Bank telephone (optional)</FieldLabel>

                      <Input
                        placeholder="Phone number"
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="bankRef.CBRNumeroCuenta"
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel>Checking account # (optional)</FieldLabel>

                      <Input
                        placeholder="Account number"
                        maxLength={50}
                        {...field}
                        value={field.value ?? ""}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </section>
          )}

          {/* ── Step 3: Trade References ── */}
          {step === 3 && (
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                    Trade references (optional, up to 3)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Companies that can vouch for your business relationships.
                  </p>
                </div>
                {tradeRefFields.length < 3 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      appendTradeRef({
                        CTREmpresa: "",
                        CTRContacto: null,
                        CTRTelefono: null,
                        CTRCorreo: null,
                      })
                    }
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add reference
                  </Button>
                )}
              </div>

              {tradeRefFields.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
                  No references added. Click &quot;Add reference&quot; to add
                  one.
                </p>
              ) : (
                <div className="space-y-4">
                  {tradeRefFields.map((refField, i) => (
                    <div
                      key={refField.id}
                      className="rounded-lg border border-border p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-foreground">
                          Reference {i + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTradeRef(i)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Controller
                          control={form.control}
                          name={`tradeRefs.${i}.CTREmpresa`}
                          render={({ field, fieldState }) => (
                            <Field className="sm:col-span-2">
                              <FieldLabel>Company name *</FieldLabel>

                              <Input
                                placeholder="Company or trade name"
                                maxLength={100}
                                {...field}
                              />

                              {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                              )}
                            </Field>
                          )}
                        />
                        <Controller
                          control={form.control}
                          name={`tradeRefs.${i}.CTRContacto`}
                          render={({ field, fieldState }) => (
                            <Field>
                              <FieldLabel>Contact name (optional)</FieldLabel>

                              <Input
                                placeholder="Contact person"
                                maxLength={100}
                                {...field}
                                value={field.value ?? ""}
                              />

                              {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                              )}
                            </Field>
                          )}
                        />
                        <Controller
                          control={form.control}
                          name={`tradeRefs.${i}.CTRTelefono`}
                          render={({ field, fieldState }) => (
                            <Field>
                              <FieldLabel>Phone (optional)</FieldLabel>

                              <Input
                                placeholder="Phone number"
                                {...field}
                                value={field.value ?? ""}
                              />

                              {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                              )}
                            </Field>
                          )}
                        />
                        <Controller
                          control={form.control}
                          name={`tradeRefs.${i}.CTRCorreo`}
                          render={({ field, fieldState }) => (
                            <Field className="sm:col-span-2">
                              <FieldLabel>Email (optional)</FieldLabel>

                              <Input
                                type="email"
                                placeholder="contact@company.com"
                                {...field}
                                value={field.value ?? ""}
                              />

                              {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                              )}
                            </Field>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {submitError && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-2">
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
            ) : (
              <div />
            )}
            <div>
              {step < TOTAL_STEPS - 1 ? (
                <Button key="next" type="button" onClick={handleNext}>
                  Next
                </Button>
              ) : (
                <Button
                  key="submit"
                  type="submit"
                  className="min-h-11"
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
              )}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
