import { CuentasPorCobrarContent } from "@/components/cuentas-por-cobrar-content";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { CuentasPorCobrarShell } from "@/components/cuentas-por-cobrar-shell";

export default function CuentasPorCobrar() {
  return (
    <LayoutWrapper pageTitle="Accounts Receivable">
      <CuentasPorCobrarShell />
    </LayoutWrapper>
  );
}
