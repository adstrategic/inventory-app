import { GroupsContent } from "@/components/groups/groups-content";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { Suspense } from "react";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function GroupsPage() {
  return (
    <LayoutWrapper pageTitle="Groups">
      <Suspense fallback={<SuspenseFallback />}>
        <GroupsContent />
      </Suspense>
    </LayoutWrapper>
  );
}
