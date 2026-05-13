/**
 * Future: `defaultsJson` when `RegistroInvitacion.modulo === PROVEEDOR` (Mproved / supplier).
 * Align keys with create/update proveedor DTO once self-registration for suppliers exists.
 *
 * An empty object `{}` is a valid placeholder until defaults are defined (e.g. retention, city).
 */
export type ProveedorInviteDefaultsJson = Record<string, unknown>;
