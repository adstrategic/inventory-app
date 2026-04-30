import { LayoutWrapper } from "@/components/layout-wrapper";
import { ClientDetails } from "@/features/clients";
import { notFound } from "next/navigation";

interface ClientPageProps {
  params: Promise<{
    secuencia: string;
  }>;
}

export default async function ClientPage({ params }: ClientPageProps) {
  const { secuencia } = await params;
  if (!secuencia) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Client details">
      <ClientDetails clientSequence={secuencia} />
    </LayoutWrapper>
  );
}
