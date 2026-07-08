import { LayoutWrapper } from "@/components/layout-wrapper";
import { PackageListForm } from "@/features/package-lists";

interface Props {
  params: { secuencia: string };
}

export default function RegisterPackageListPage({ params }: Props) {
  return (
    <LayoutWrapper pageTitle="Register Package List">
      <PackageListForm secuencia={Number(params.secuencia)} />
    </LayoutWrapper>
  );
}
