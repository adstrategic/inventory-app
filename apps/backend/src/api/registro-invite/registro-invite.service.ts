import { RegistroInvitacionModulo } from "../../generated/prisma/enums.js";
import { PublicInviteError } from "./public-invite-error.js";

export { RegistroInvitacionModulo };

export function assertInviteModulo(
  invite: { modulo: (typeof RegistroInvitacionModulo)[keyof typeof RegistroInvitacionModulo] },
  expected: (typeof RegistroInvitacionModulo)[keyof typeof RegistroInvitacionModulo],
): void {
  if (invite.modulo !== expected) {
    throw new PublicInviteError(404, "NOT_FOUND", "Invite not found");
  }
}
