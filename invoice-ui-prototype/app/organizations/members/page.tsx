"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useMembers,
  useResendInvitation,
  useRemoveMember,
  Member,
  MembersTable,
  MembersFilters,
  ConfirmDialog,
} from "@/features/organizations";

export default function MembersPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    action: "resend" | "remove" | null;
    member: Member | null;
  }>({
    isOpen: false,
    action: null,
    member: null,
  });

  const {
    data,
    isLoading,
    error: queryError,
  } = useMembers({
    enabled: !!session,
  });

  const resendInvitation = useResendInvitation();
  const removeMember = useRemoveMember();

  const members = data?.members || [];
  const error = queryError?.message || "";

  // Filter members
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      searchTerm === "" ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${member.firstName} ${member.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesRole =
      roleFilter === "all" || member.roles.includes(roleFilter);

    return matchesSearch && matchesRole;
  });

  const handleResendInvitation = async (member: Member) => {
    if (!member.invitationId) {
      alert("No invitation information available");
      return;
    }

    try {
      await resendInvitation.mutateAsync(member.invitationId);
      setConfirmDialog({ isOpen: false, action: null, member: null });
    } catch (error: any) {
      alert(error.message || "Error resending invitation");
    }
  };

  const handleRemoveMember = async (member: Member) => {
    try {
      await removeMember.mutateAsync(member.id);
      setConfirmDialog({ isOpen: false, action: null, member: null });
    } catch (error: any) {
      alert(error.message || "Error removing member");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <p className="text-gray-500">Loading members...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage the members of your organization
            </p>
          </div>
          <Link
            href="/organizations/invitations/create"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Invite User
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <MembersFilters
          searchTerm={searchTerm}
          roleFilter={roleFilter}
          onSearchChange={setSearchTerm}
          onRoleFilterChange={setRoleFilter}
        />

        <MembersTable
          members={filteredMembers}
          isLoading={isLoading}
          onResend={(member) =>
            setConfirmDialog({
              isOpen: true,
              action: "resend",
              member,
            })
          }
          onRemove={(member) =>
            setConfirmDialog({
              isOpen: true,
              action: "remove",
              member,
            })
          }
        />

        {/* Summary */}
        <div className="mt-4 text-sm text-gray-500">
          Showing {filteredMembers.length} of {members.length} members
        </div>

        {/* Confirm Dialog */}
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          title={
            confirmDialog.action === "resend"
              ? "Resend Invitation"
              : "Remove Member"
          }
          message={
            confirmDialog.action === "resend"
              ? `Are you sure you want to resend the invitation to ${confirmDialog.member?.email}?`
              : `Are you sure you want to remove ${confirmDialog.member?.email} from the organization? This action cannot be undone.`
          }
          confirmText={confirmDialog.action === "resend" ? "Resend" : "Remove"}
          variant={confirmDialog.action === "remove" ? "danger" : "default"}
          onConfirm={() => {
            if (confirmDialog.member) {
              if (confirmDialog.action === "resend") {
                handleResendInvitation(confirmDialog.member);
              } else {
                handleRemoveMember(confirmDialog.member);
              }
            }
          }}
          onCancel={() =>
            setConfirmDialog({ isOpen: false, action: null, member: null })
          }
        />
      </div>
    </div>
  );
}
