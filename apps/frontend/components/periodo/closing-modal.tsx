"use client";

import { useState } from "react";
import { Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { periodoApi, type PeriodoStatus, type ValidacionPreCierre } from "@/lib/api/periodo";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function periodoLabel(mes: number, ano: number) {
  return `${MONTH_NAMES[mes - 1]} ${2000 + ano}`;
}

type Step = "idle" | "validating" | "confirm" | "closing" | "done";

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 2,
});

interface ClosingModalProps {
  status: PeriodoStatus;
  onClosed: () => void;
  /** When false the close action is hidden and a contact-admin message is shown instead. */
  isAdmin?: boolean;
  /** Called when the user dismisses the modal to register movements first. */
  onDismiss?: () => void;
}

export function ClosingModal({ status, onClosed, isAdmin = true, onDismiss }: ClosingModalProps) {
  const periodo = status.periodoACerrar!;
  const [step, setStep] = useState<Step>("idle");
  const [validacion, setValidacion] = useState<ValidacionPreCierre | null>(null);

  const ejecutarCierre = async () => {
    setStep("closing");
    try {
      const { message } = await periodoApi.cerrarMes(periodo.mes, periodo.ano);
      toast.success(message || `Period ${periodoLabel(periodo.mes, periodo.ano)} closed successfully`);
      setStep("done");
      onClosed();
    } catch (error: any) {
      toast.error(error.message || "Failed to close the period");
      setStep("idle");
    }
  };

  /**
   * Outstanding items no longer block the close — receptions are costed on
   * arrival, so the period is consistent regardless. They are shown once for
   * confirmation, then the close proceeds.
   */
  const handleCerrar = async () => {
    setStep("validating");
    let val: ValidacionPreCierre;
    try {
      ({ data: val } = await periodoApi.validarCierre(periodo.mes, periodo.ano));
    } catch (error: any) {
      toast.error(error.message || "Failed to validate the period");
      setStep("idle");
      return;
    }

    setValidacion(val);
    if (!val.valido) {
      setStep("confirm");
      return;
    }

    await ejecutarCierre();
  };

  const isLoading = step === "validating" || step === "closing";
  const varianzas = validacion?.varianzas;
  const hasVarianzas =
    varianzas != null &&
    (varianzas.valorInventario !== 0 || varianzas.valorGasto !== 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <AlertTriangle className="text-amber-500 shrink-0" size={24} />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Month-End Close Required</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            The period{" "}
            <strong>{periodoLabel(periodo.mes, periodo.ano)}</strong> needs to be
            closed before continuing.
          </p>
        </div>
      </div>

      {step === "confirm" && validacion && (
        <div className="space-y-3">
          {validacion.packageListsPendientes.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-medium text-amber-900 mb-2">
                {validacion.packageListsPendientes.length} package list
                {validacion.packageListsPendientes.length === 1 ? "" : "s"} not
                yet invoiced:
              </p>
              <ul className="text-xs text-amber-800 space-y-1 max-h-36 overflow-y-auto">
                {validacion.packageListsPendientes.map((pl) => (
                  <li key={pl.PLGId} className="flex justify-between gap-2">
                    <span>
                      #{pl.PLGNro} · PO #{pl.purchaseOrderNro}
                    </span>
                    <span className="text-amber-700">{pl.proveedor}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-amber-800 mt-2">
                These are already costed at the purchase order price, so closing
                is safe. If an invoice later bills a different price, the
                difference is applied to the period it is registered in — this
                period stays as reported.
              </p>
            </div>
          )}

          {validacion.entradas.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm font-medium text-red-800 mb-2">
                {validacion.entradas.length} zero-cost entr
                {validacion.entradas.length === 1 ? "y" : "ies"} from before
                receptions were costed on arrival:
              </p>
              <ul className="text-xs text-red-700 space-y-1 max-h-36 overflow-y-auto">
                {validacion.entradas.map((e) => (
                  <li key={e.MVId} className="flex justify-between gap-2">
                    <span>{e.invcaruni.CKDescripcion}</span>
                    <span className="text-gray-500">
                      Doc: {e.MVNroDocumento}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-red-700 mt-2">
                These carry no value into the average. Cost them before closing
                if you can — after the close, their full invoice value lands in
                a later period.
              </p>
            </div>
          )}
        </div>
      )}

      {hasVarianzas && (step === "confirm" || step === "idle") && varianzas && (
        <div className="rounded-lg border border-gray-200 bg-white p-3 text-sm">
          <p className="font-medium text-gray-800 mb-1">
            Purchase price variance in this period
          </p>
          <div className="flex justify-between text-xs text-gray-600">
            <span>Absorbed into inventory</span>
            <span>{currency.format(varianzas.valorInventario)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-600 mt-0.5">
            <span>Did not reach inventory (goods already sold)</span>
            <span>{currency.format(varianzas.valorGasto)}</span>
          </div>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
        <p>Closing the month will create the opening balances for the next period.</p>
        <p className="mt-1 text-xs text-gray-400">
          This operation cannot be undone. Make sure all movements for the period
          are correctly registered before closing.
        </p>
      </div>

      {isAdmin ? (
        <>
          <Button
            onClick={step === "confirm" ? ejecutarCierre : handleCerrar}
            disabled={isLoading || step === "done"}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin mr-2" />
                {step === "validating" ? "Validating..." : "Closing period..."}
              </>
            ) : step === "done" ? (
              <>
                <CheckCircle2 size={16} className="mr-2" />
                Closed successfully
              </>
            ) : step === "confirm" ? (
              `Close ${periodoLabel(periodo.mes, periodo.ano)} anyway`
            ) : (
              `Close ${periodoLabel(periodo.mes, periodo.ano)}`
            )}
          </Button>

          {step === "confirm" && (
            <Button variant="outline" onClick={() => setStep("idle")} className="w-full">
              Go back
            </Button>
          )}

          {onDismiss && step !== "done" && (
            <Button
              variant="ghost"
              onClick={onDismiss}
              disabled={isLoading}
              className="w-full text-gray-500"
            >
              Register movements first
            </Button>
          )}
        </>
      ) : (
        <>
          <p className="text-sm text-center text-gray-500 py-2">
            Contact your administrator to close the{" "}
            <strong>{periodoLabel(periodo.mes, periodo.ano)}</strong> period.
          </p>
          {onDismiss && (
            <Button
              variant="ghost"
              onClick={onDismiss}
              className="w-full text-gray-500"
            >
              Dismiss
            </Button>
          )}
        </>
      )}
    </div>
  );
}
