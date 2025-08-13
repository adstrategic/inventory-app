import { LayoutWrapper } from "@/components/layout-wrapper";
import { GroupDetails } from "@/components/groups/group-details";
import { notFound } from "next/navigation";

interface GroupPageProps {
  params: Promise<{
    sequence: string;
  }>;
}

export default async function GroupPage({ params }: GroupPageProps) {
  const { sequence } = await params;

  if (!sequence) {
    notFound();
  }

  return (
    <LayoutWrapper pageTitle="Group details">
      <GroupDetails groupSequence={sequence} />
    </LayoutWrapper>
  );
}
