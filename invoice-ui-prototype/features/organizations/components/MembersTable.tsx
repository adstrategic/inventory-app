"use client";

import { useSession } from "next-auth/react";
import { Member } from "../types/server-types";
import UserAvatar from "./UserAvatar";
import StatusBadge from "./StatusBadge";
import RoleBadge from "./RoleBadge";

interface MembersTableProps {
  members: Member[];
  isLoading: boolean;
  onResend: (member: Member) => void;
  onRemove: (member: Member) => void;
}

export function MembersTable({
  members,
  isLoading,
  onResend,
  onRemove,
}: MembersTableProps) {
  const { data: session } = useSession();
  const currentUserEmail = session?.user?.email;

  const getPrimaryRole = (
    roles: string[]
  ): "org_admin" | "warehouse_manager" | null => {
    if (roles.includes("org_admin")) return "org_admin";
    if (roles.includes("warehouse_manager")) return "warehouse_manager";
    return null;
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 text-gray-500">Loading members...</div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Join Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No members found in the organization
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Join Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {members.map((member) => {
              const primaryRole = getPrimaryRole(member.roles);
              const joinedDate = member.invitationAcceptedAt
                ? new Date(member.invitationAcceptedAt).toLocaleDateString()
                : "N/A";

              return (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <UserAvatar
                        firstName={member.firstName}
                        lastName={member.lastName}
                        email={member.email}
                        size="sm"
                        className="mr-3"
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {member.firstName || member.lastName
                            ? `${member.firstName} ${member.lastName}`.trim()
                            : member.email}
                        </div>
                        {member.username &&
                          member.username !== member.email && (
                            <div className="text-sm text-gray-500">
                              @{member.username}
                            </div>
                          )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{member.email}</div>
                    {!member.emailVerified && (
                      <div className="text-xs text-yellow-600">
                        Email not verified
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {primaryRole ? (
                      <RoleBadge role={primaryRole} />
                    ) : (
                      <span className="text-sm text-gray-500">No role</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={member.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {joinedDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      {member.status === "pending" && (
                        <button
                          onClick={() => onResend(member)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Resend
                        </button>
                      )}
                      {/* Only show Remove button for warehouse_manager users */}
                      {member.roles.includes("warehouse_manager") && (
                        <button
                          onClick={() => onRemove(member)}
                          disabled={member.email === currentUserEmail}
                          className="text-red-600 hover:text-red-900 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:text-gray-400"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
