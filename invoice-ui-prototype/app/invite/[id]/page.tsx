"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InviteInformation } from "./_components/invite-information";
import { InviteAuthCard } from "@/app/invite/[id]/_components/invite-auth-card";

type Invitation = {
  id: string;
  email?: string;
  organizationId: string;
  organizationName?: string;
  role?: string;
};

export default function InvitePage() {
  const params = useParams();
  const id = params.id as string;
  const { data: session, isPending } = authClient.useSession();
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [fetchFailed, setFetchFailed] = useState(false);

  useEffect(() => {
    if (isPending || !id) return;
    setFetchFailed(false);
    authClient.organization
      .getInvitation({ query: { id } })
      .then((res) => {
        if (res.error) {
          setFetchFailed(true);
          return;
        }
        if (res.data) {
          setInvitation(res.data as Invitation);
        } else {
          setFetchFailed(true);
        }
      })
      .catch(() => {
        setFetchFailed(true);
      });
  }, [id, isPending, session]);

  if (!session) {
    return (
      <div className="container mx-auto my-6 max-w-2xl px-4">
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Organization invitation</CardTitle>
            <CardDescription>
              Create your account or sign in to continue with your invitation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InviteAuthCard invitationId={id} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (fetchFailed || invitation == null) {
    return (
      <div className="container mx-auto my-6 max-w-2xl px-4">
        <Card>
          <CardHeader>
            <CardTitle>Invitation unavailable</CardTitle>
            <CardDescription>
              This invitation is invalid, expired, or no longer available.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto my-6 max-w-2xl px-4">
      <Card>
        <CardHeader>
          <CardTitle>Organization invitation</CardTitle>
          <CardDescription>
            You have been invited to join {invitation.organizationName ?? "an organization"}{" "}
            as {invitation.role ?? "a member"}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InviteInformation invitation={invitation} />
        </CardContent>
      </Card>
    </div>
  );
}
