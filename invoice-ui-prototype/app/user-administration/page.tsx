import { UserAdministrationContent } from "@/components/user-administration-content";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function UserAdministration() {
  return (
    <LayoutWrapper pageTitle="User Administration">
      <UserAdministrationContent />
    </LayoutWrapper>
  );
}
