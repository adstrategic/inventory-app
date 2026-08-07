import { LayoutWrapper } from "@/components/layout-wrapper";
import { PackageListForm } from "@/features/package-lists";

interface Props {
  params: Promise<{ secuencia: string }>;
}

export default async function RegisterPackageListPage({ params }: Props) {
  const resolvedParams = await params;
  return (
    <LayoutWrapper pageTitle="Register Package List">
      <PackageListForm secuencia={Number(resolvedParams.secuencia)} />
    </LayoutWrapper>
  );
}
