// Member-related schemas (if needed for future operations)
// Currently members are read-only, but this file is here for consistency

export interface ResendInvitationData {
  invitationId: string;
}

export interface RemoveMemberData {
  memberId: string;
}
