import { AccountsReceivableContent } from "@/components/accounts-receivable-content";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { AccountsReceivableShell } from "@/components/accounts-receivable-shell";

export default function AccountsReceivablePage() {
  return (
    <LayoutWrapper pageTitle="Accounts Receivable">
      <AccountsReceivableShell />
    </LayoutWrapper>
  );
}
