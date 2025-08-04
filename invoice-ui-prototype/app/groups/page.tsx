import { GroupsContent } from "@/components/groups/groups-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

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
      <GroupsContent />
    </LayoutWrapper>
  );
}
