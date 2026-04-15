"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Invitation = {
  id: string;
  email?: string;
  organizationId: string;
  organizationName?: string;
  role?: string;
};

export function InviteInformation({
  invitation,
}: {
  invitation: Invitation;
}) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [accepting, setAccepting] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const sessionEmail = session?.user?.email ?? null;
  const hasEmailMismatch =
    !!sessionEmail &&
    !!invitation.email &&
    sessionEmail.trim().toLowerCase() !== invitation.email.trim().toLowerCase();

  function acceptInvite() {
    if (hasEmailMismatch) {
      toast.error(
        "This invitation belongs to another email. Ask an admin to resend it to your current account email.",
      );
      return;
    }

    setAccepting(true);
    authClient.organization.acceptInvitation(
      { invitationId: invitation.id },
      {
        onSuccess: async () => {
          await authClient.organization.setActive({
            organizationId: invitation.organizationId,
          });
          router.push("/organizations");
        },
        onError: (error) => {
          toast.error(
            (error as { error?: { message?: string } })?.error?.message ||
              "Failed to accept invitation"
          );
          setAccepting(false);
        },
      }
    );
  }

  function rejectInvite() {
    setRejecting(true);
    authClient.organization.rejectInvitation(
      { invitationId: invitation.id },
      {
        onSuccess: () => {
          router.push("/");
        },
        onError: (error) => {
          toast.error(
            (error as { error?: { message?: string } })?.error?.message ||
              "Failed to reject invitation"
          );
          setRejecting(false);
        },
      }
    );
  }

  return (
    <div className="space-y-4">
      {hasEmailMismatch ? (
        <p className="text-sm text-amber-700">
          This invitation was sent to{" "}
          <span className="font-medium">{invitation.email}</span>, but you are signed in as{" "}
          <span className="font-medium">{sessionEmail}</span>. Ask an admin to send a new
          invitation to your current email.
        </p>
      ) : null}
      <div className="flex gap-2">
      <Button
        onClick={acceptInvite}
        disabled={accepting || rejecting || hasEmailMismatch}
      >
        {accepting ? "Accepting…" : "Accept"}
      </Button>
      <Button
        variant="outline"
        onClick={rejectInvite}
        disabled={accepting || rejecting}
      >
        {rejecting ? "Rejecting…" : "Reject"}
      </Button>
      </div>
    </div>
  );
}
