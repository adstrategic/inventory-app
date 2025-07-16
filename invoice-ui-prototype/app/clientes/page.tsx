import { LayoutWrapper } from "@/components/layout-wrapper";
import { ClientesContent } from "@/components/clientes-content";

export default function ClientesPage() {
  return (
    <LayoutWrapper pageTitle="Clientes">
      <ClientesContent />
    </LayoutWrapper>
  );
}
