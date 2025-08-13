import { LayoutWrapper } from "@/components/layout-wrapper";
import { ProveedoresContent } from "@/components/suppliers/suppliers-content";

export default function SuppliersPage() {
  return (
    <LayoutWrapper pageTitle="Suppliers">
      <ProveedoresContent />
    </LayoutWrapper>
  );
}
