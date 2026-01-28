// Types for organization members and invitations

export interface Member {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  enabled: boolean;
  emailVerified: boolean;
  roles: string[];
  status: "active" | "pending";
  invitationId?: string;
  invitationStatus?: string;
  invitationCreatedAt?: string;
  invitationAcceptedAt?: string;
}

export interface MembersResponse {
  members: Member[];
}

export interface Invitation {
  id: string;
  code: string;
  email: string | null;
  role: string;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "CANCELLED";
  message: string | null;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
  organizacion: {
    id: string;
    nombre: string;
  };
}

export interface InvitationsResponse {
  invitations: Invitation[];
  pagination?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
