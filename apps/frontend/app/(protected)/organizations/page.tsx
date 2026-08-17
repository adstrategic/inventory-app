"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";
import { OrganizationSelect } from "./_components/organization-select";
import { OrganizationTabs } from "./_components/organization-tabs";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { PermissionGuard } from "@/components/permission-guard";

export default function OrganizationsPage() {
  const { data: session, isPending } = authClient.useSession();

  if (!isPending && !session) {
    redirect("/sign-in");
  }

  return (
    <PermissionGuard
      entity="organization"
      permissions={["invite_member", "remove_member", "update_member_role"]}
    >
      <div className="container mx-auto my-6 px-4">
        <Link
          href="/"
          className="inline-flex items-center mb-6 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Link>

        <div className="flex flex-wrap items-center mb-8 gap-2">
          <OrganizationSelect />
          <FeatureTutorialButtons feature="organizations" />
        </div>

        <OrganizationTabs />
      </div>
    </PermissionGuard>
  );
}
