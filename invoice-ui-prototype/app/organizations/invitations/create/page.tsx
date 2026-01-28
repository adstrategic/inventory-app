"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useCreateInvitation,
  InvitationFormData,
  InvitationForm,
} from "@/features/organizations";

export default function CreateInvitationPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const createInvitation = useCreateInvitation();

  const handleSubmit = async (data: InvitationFormData) => {
    if (!session?.accessToken) {
      setError("You are not authenticated");
      return;
    }

    setError("");
    setSuccess(false);

    try {
      await createInvitation.mutateAsync(data);
      setSuccess(true);

      setTimeout(() => {
        router.push("/organizations/members");
      }, 2000);
    } catch (error: any) {
      setError(error.message || "Error creating invitation");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/organizations/members"
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            ← Go back to members
          </Link>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Create New Invitation
          </h1>

          <InvitationForm
            onSubmit={handleSubmit}
            isLoading={createInvitation.isPending}
            error={error}
            success={success}
          />

          <div className="mt-6">
            <Link
              href="/organizations/members"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-center text-gray-700 hover:bg-gray-50 inline-block"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
