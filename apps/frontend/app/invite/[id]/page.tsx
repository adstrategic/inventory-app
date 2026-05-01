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
      <div className="flex min-h-svh items-start justify-center px-4 pt-16 sm:pt-24">
        <div className="w-full max-w-md">
          <Card className="shadow-md">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">
                You&apos;ve been invited
              </CardTitle>
              <CardDescription>
                Create a new account or sign in to accept the invitation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InviteAuthCard invitationId={id} />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (fetchFailed || invitation == null) {
    return (
      <div className="flex min-h-svh items-start justify-center px-4 pt-16 sm:pt-24">
        <div className="w-full max-w-md">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-xl">Invitation unavailable</CardTitle>
              <CardDescription>
                This invitation is invalid, expired, or no longer available.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh items-start justify-center px-4 pt-16 sm:pt-24">
      <div className="w-full max-w-md">
        <Card className="shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Organization invitation</CardTitle>
            <CardDescription>
              You have been invited to join{" "}
              <span className="font-medium text-foreground">
                {invitation.organizationName ?? "an organization"}
              </span>{" "}
              as {invitation.role ?? "a member"}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InviteInformation invitation={invitation} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
