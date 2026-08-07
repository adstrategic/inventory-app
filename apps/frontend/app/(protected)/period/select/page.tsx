"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  periodoApi,
  type PeriodoItem,
  type PeriodoStatus,
} from "@/lib/api/periodo";
import { PeriodSelector } from "@/components/periodo/period-selector";
import { ClosingModal } from "@/components/periodo/closing-modal";
import { authClient } from "@/lib/auth-client";
import { usePeriodo } from "@/lib/context/periodo-context";
import Image from "next/image";

type Step = "loading" | "period-selector" | "closing-inline";

export default function PeriodSelectPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackURL = params.get("callbackURL") ?? "/";
  const { refreshPeriodo } = usePeriodo();

  const [step, setStep] = useState<Step>("loading");
  const [periodos, setPeriodos] = useState<PeriodoItem[]>([]);
  const [status, setStatus] = useState<PeriodoStatus | null>(null);
  const [pendingPeriodo, setPendingPeriodo] = useState<{
    mes: number;
    ano: number;
  } | null>(null);

  const { data: activeOrg } = authClient.useActiveOrganization();
  const { data: session } = authClient.useSession();
  const currentMember = activeOrg?.members?.find(
    (m) => m.userId === session?.user?.id,
  );
  const isAdmin = currentMember?.role === "admin";

  const fetchData = useCallback(async () => {
    // // ── TESTING SHORTCUT ────────────────────────────────────────────────────
    // // ACTIVE. Skips the API and forces the closing modal for the period below,
    // // so a period the backend would not offer yet (e.g. the current month) can
    // // still be closed by hand. Re-comment this block when done testing.
    // const forcedPeriodo = { mes: 8, ano: 26 };
    // const forcedLabel = "August 2026";

    // const hardcodedStatus: PeriodoStatus = {
    //   necesitaCierre: true,
    //   periodoACerrar: forcedPeriodo,
    //   ultimoPeriodoCerrado: { mes: 7, ano: 26 },
    // };
    // setStatus(hardcodedStatus);
    // setPeriodos([{ ...forcedPeriodo, label: forcedLabel, cerrado: false }]);
    // setPendingPeriodo(forcedPeriodo);
    // setStep("closing-inline");
    // return;
    // ── END TESTING SHORTCUT ────────────────────────────────────────────────

    try {
      const [statusRes, disponiblesRes] = await Promise.all([
        periodoApi.getStatus(),
        periodoApi.listarDisponibles(),
      ]);
      setStatus(statusRes.data);
      setPeriodos(disponiblesRes.data);
      setStep("period-selector");
    } catch {
      setStep("period-selector");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const navigate = useCallback(
    async (mes: number, ano: number) => {
      await periodoApi.setActivo(mes, ano);
      await refreshPeriodo();
      router.push(callbackURL);
    },
    [refreshPeriodo, router, callbackURL],
  );

  const handleSelect = useCallback(
    async (mes: number, ano: number) => {
      const today = new Date();
      const isCurrentMonth =
        mes === today.getMonth() + 1 && 2000 + ano === today.getFullYear();

      if (isCurrentMonth && status?.necesitaCierre && status.periodoACerrar) {
        // Previous month not closed — intercept and show closing modal
        setPendingPeriodo({ mes, ano });
        setStep("closing-inline");
        return;
      }

      await navigate(mes, ano);
    },
    [status, navigate],
  );

  const handleMonthClosed = useCallback(async () => {
    try {
      const [statusRes, disponiblesRes] = await Promise.all([
        periodoApi.getStatus(),
        periodoApi.listarDisponibles(),
      ]);
      setStatus(statusRes.data);
      setPeriodos(disponiblesRes.data);

      if (!statusRes.data.necesitaCierre && pendingPeriodo) {
        await navigate(pendingPeriodo.mes, pendingPeriodo.ano);
      } else {
        // Still needs closing (edge case) or no pending — back to selector
        setStep("period-selector");
        setPendingPeriodo(null);
      }
    } catch {
      setStep("period-selector");
      setPendingPeriodo(null);
    }
  }, [pendingPeriodo, navigate]);

  const handleDismissClosing = useCallback(() => {
    setStep("period-selector");
    setPendingPeriodo(null);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="flex justify-center mb-6">
          <Image
            src="/logocimaognbg.png"
            alt="CIMA logo"
            width={100}
            height={100}
            className="w-32"
          />
        </div>

        {step === "loading" && (
          <div className="flex flex-col items-center justify-center gap-3 py-8">
            <Loader2 className="animate-spin text-teal-600" size={32} />
            <p className="text-sm text-gray-500">Loading working period...</p>
          </div>
        )}

        {step === "period-selector" && (
          <PeriodSelector periodos={periodos} onSelect={handleSelect} />
        )}

        {step === "closing-inline" && status?.periodoACerrar && (
          <ClosingModal
            status={status}
            onClosed={handleMonthClosed}
            isAdmin={isAdmin}
            onDismiss={handleDismissClosing}
          />
        )}
      </div>
    </div>
  );
}
