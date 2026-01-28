// // 3. Archivo: src/utils/keycloak-admin.ts
// import axios from "axios";

// class KeycloakAdmin {
//   private accessToken: string | null = null;
//   private tokenExpiry: number = 0;

//   async getToken(): Promise<string> {
//     if (this.accessToken && Date.now() < this.tokenExpiry) {
//       return this.accessToken;
//     }

//     try {
//       const response = await axios.post(
//         `${process.env.KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`,
//         new URLSearchParams({
//           client_id: "admin-cli",
//           username: process.env.KEYCLOAK_ADMIN_USER!,
//           password: process.env.KEYCLOAK_ADMIN_PASSWORD!,
//           grant_type: "password",
//         }),
//         {
//           headers: {
//             "Content-Type": "application/x-www-form-urlencoded",
//           },
//         }
//       );

//       this.accessToken = response.data.access_token;
//       this.tokenExpiry = Date.now() + response.data.expires_in * 1000;

//       if (!this.accessToken) {
//         throw new Error("No se recibió token de acceso");
//       }

//       return this.accessToken;
//     } catch (error) {
//       console.error("Error obteniendo token de admin:", error);
//       throw new Error("No se pudo autenticar con Keycloak");
//     }
//   }

//   async addUserToOrganization(
//     userId: string,
//     organizationId: string
//   ): Promise<void> {
//     const token = await this.getToken();

//     await axios.put(
//       `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/organizations/${organizationId}/members/${userId}`,
//       {},
//       {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );
//   }

//   async assignModulesToUser(userId: string, modules: string[]): Promise<void> {
//     const token = await this.getToken();

//     // Asignar roles de módulos al usuario
//     for (const module of modules) {
//       await axios.post(
//         `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${userId}/role-mappings/realm`,
//         [{ name: module }],
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//         }
//       );
//     }
//   }

//   async createOrganization(name: string, domain?: string): Promise<string> {
//     const token = await this.getToken();

//     const response = await axios.post(
//       `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/organizations`,
//       {
//         name,
//         alias: name.toLowerCase().replace(/\s+/g, "-"),
//         domains: domain ? [domain] : [],
//         enabled: true,
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     // Extraer ID de la respuesta o del header Location
//     const location = response.headers.location;
//     const orgId = location?.split("/").pop() || response.data.id;

//     return orgId;
//   }
// }

// export const keycloakAdmin = new KeycloakAdmin();

import axios from "axios";

interface CreateOrganizationParams {
  name: string;
  alias: string;
  enabled: boolean;
  description?: string;
  // attributes?: Record<string, any>;
  domains?: Array<{ name: string; verified: boolean }>;
}

class KeycloakAdmin {
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;
  private baseUrl: string;
  private realm: string;

  constructor() {
    this.baseUrl = process.env.KEYCLOAK_URL || "http://localhost:8080";
    this.realm = process.env.KEYCLOAK_REALM || "sicom";
  }

  async getToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/realms/master/protocol/openid-connect/token`,
        new URLSearchParams({
          client_id: "admin-cli",
          username: process.env.KEYCLOAK_ADMIN_USER!,
          password: process.env.KEYCLOAK_ADMIN_PASSWORD!,
          grant_type: "password",
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000 - 60000; // 1 min buffer

      if (!this.accessToken) {
        throw Error("No access token");
      }

      return this.accessToken;
    } catch (error) {
      console.error("Error obteniendo token de admin:", error);
      throw new Error("No se pudo autenticar con Keycloak");
    }
  }

  async createOrganization(params: CreateOrganizationParams): Promise<string> {
    const token = await this.getToken();

    console.log(params);

    try {
      const response = await axios.post(
        `${this.baseUrl}/admin/realms/${this.realm}/organizations`,
        params,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      // Extraer ID de la respuesta
      const location = response.headers.location;
      const orgId = location?.split("/").pop();

      if (!orgId) {
        throw new Error("No se pudo obtener el ID de la organización");
      }

      return orgId;
    } catch (error: any) {
      console.error(
        "Error creando organización:",
        error.response?.data || error
      );
      throw new Error("Error al crear organización en Keycloak");
    }
  }

  // ===================================
  // ACTUALIZACIÓN DE KEYCLOAK ADMIN
  // ===================================
  // Agregar a keycloak-admin.ts

  async addOrganizationToUserAttributes(
    userId: string,
    organizationId: string
  ): Promise<void> {
    const token = await this.getToken();

    try {
      // Obtener usuario actual
      const userResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const user = userResponse.data;

      // Actualizar atributos del usuario
      const updatedUser = {
        ...user,
        attributes: {
          ...user.attributes,
          organizationId: organizationId, // Set as single value instead of array
        },
      };

      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}`,
        updatedUser,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Atributo organizationId agregado al usuario");
    } catch (error: any) {
      console.error(
        "Error agregando organizationId a atributos:",
        error.response?.data || error
      );
      throw error; // Re-throw the error to handle it in the calling function
    }
  }

  async addUserToOrganization(
    userId: string,
    organizationId: string
  ): Promise<void> {
    const token = await this.getToken();

    // En Keycloak 26, enviar solo el ID como string
    await axios.post(
      `${this.baseUrl}/admin/realms/${this.realm}/organizations/${organizationId}/members`,
      userId, // Solo el ID como string, no como objeto
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  async assignRolesToUser(userId: string, roleNames: string[]): Promise<void> {
    const token = await this.getToken();

    // Primero obtener los roles disponibles
    const rolesResponse = await axios.get(
      `${this.baseUrl}/admin/realms/${this.realm}/roles`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const availableRoles = rolesResponse.data;
    const rolesToAssign = availableRoles.filter((role: any) =>
      roleNames.includes(role.name)
    );

    if (rolesToAssign.length === 0) {
      const availableRoleNames = availableRoles
        .map((r: any) => r.name)
        .join(", ");
      throw new Error(
        `The roles specified were not found: ${roleNames.join(
          ", "
        )}. Available roles: ${availableRoleNames || "none"}`
      );
    }

    // Asignar roles al usuario
    await axios.post(
      `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/role-mappings/realm`,
      rolesToAssign,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  async removeUserFromOrganization(
    userId: string,
    organizationId: string
  ): Promise<void> {
    const token = await this.getToken();

    await axios.delete(
      `${this.baseUrl}/admin/realms/${this.realm}/organizations/${organizationId}/members/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  /**
   * Función de debug para verificar qué información trae el fetch de miembros de organización
   * Verifica si los roles están incluidos en la respuesta
   * @param organizationId - ID de la organización en Keycloak
   * @param roleName - Nombre del rol a buscar (ej: "bodeguero")
   */
  async debugOrganizationMembersWithRoles(
    organizationId: string,
    roleName: string = "bodeguero"
  ): Promise<void> {
    console.log("\n🔍 ===== DEBUG: Verificando miembros de organización =====");
    console.log(`📋 Organización ID: ${organizationId}`);
    console.log(`📋 Rol buscado: ${roleName}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    const token = await this.getToken();

    try {
      // Fetch 1: Obtener miembros de la organización
      console.log("📡 Fetch 1: Obteniendo miembros de la organización...");
      const membersResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/organizations/${organizationId}/members`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const members = membersResponse.data || [];
      console.log(`✅ Miembros encontrados: ${members.length}\n`);

      if (members.length === 0) {
        console.log("⚠️  No se encontraron miembros en la organización\n");
        return;
      }

      // Analizar estructura del primer miembro
      console.log("📊 ===== ESTRUCTURA DEL PRIMER MIEMBRO =====");
      const firstMember = members[1];
      console.log("Claves disponibles:", Object.keys(firstMember));
      console.log("\n📄 Datos completos del primer miembro:");
      console.log(JSON.stringify(firstMember, null, 2));
      console.log("\n");

      // Verificar si tiene roles incluidos
      const hasRealmRoles = "realmRoles" in firstMember;
      const hasClientRoles = "clientRoles" in firstMember;
      const hasRoles = "roles" in firstMember;

      console.log("🔍 ===== VERIFICACIÓN DE ROLES =====");
      console.log(`❓ ¿Tiene 'realmRoles'?: ${hasRealmRoles}`);
      console.log(`❓ ¿Tiene 'clientRoles'?: ${hasClientRoles}`);
      console.log(`❓ ¿Tiene 'roles'?: ${hasRoles}`);

      if (hasRealmRoles) {
        console.log(
          `\n✅ Los miembros SÍ incluyen realmRoles:`,
          firstMember.realmRoles
        );
      } else {
        console.log(
          `\n❌ Los miembros NO incluyen realmRoles - necesitaremos fetch adicional`
        );
      }

      // Obtener información del rol
      console.log("\n📡 Fetch 2: Obteniendo información del rol...");
      const roleResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/roles/${roleName}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const role = roleResponse.data;
      console.log(`✅ Rol encontrado:`, {
        id: role.id,
        name: role.name,
        description: role.description,
      });

      // Si los miembros NO tienen roles, hacer fetch para verificar
      if (!hasRealmRoles) {
        console.log(
          "\n📡 Fetch 3-N: Verificando roles de cada miembro (en paralelo)..."
        );
        const roleChecks = await Promise.all(
          members.slice(0, 3).map(async (member: any, index: number) => {
            try {
              const userRolesResponse = await axios.get(
                `${this.baseUrl}/admin/realms/${this.realm}/users/${member.id}/role-mappings/realm`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              const userRoles = userRolesResponse.data || [];
              const hasRole = userRoles.some(
                (r: any) => r.id === role.id || r.name === roleName
              );

              console.log(
                `\n👤 Miembro ${index + 1}: ${member.email || member.username}`
              );
              console.log(`   - ID: ${member.id}`);
              console.log(`   - Roles encontrados: ${userRoles.length}`);
              console.log(
                `   - Tiene rol '${roleName}': ${hasRole ? "✅ SÍ" : "❌ NO"}`
              );
              if (userRoles.length > 0) {
                console.log(
                  `   - Lista de roles:`,
                  userRoles.map((r: any) => r.name).join(", ")
                );
              }

              return { member, hasRole, userRoles };
            } catch (error: any) {
              console.log(
                `\n❌ Error verificando roles del miembro ${index + 1}:`,
                error.response?.status || error.message
              );
              return { member, hasRole: false, userRoles: [] };
            }
          })
        );

        const bodegueros = roleChecks.filter((check) => check.hasRole);
        console.log(
          `\n📊 RESUMEN: ${bodegueros.length} de ${members.length} miembros tienen el rol '${roleName}'`
        );
      } else {
        // Si los miembros SÍ tienen roles, filtrar directamente
        console.log("\n✅ Filtrando miembros con roles incluidos...");
        const bodegueros = members.filter((member: any) => {
          const hasRole =
            member.realmRoles &&
            Array.isArray(member.realmRoles) &&
            member.realmRoles.includes(roleName);
          return hasRole;
        });

        console.log(
          `\n📊 RESUMEN: ${bodegueros.length} de ${members.length} miembros tienen el rol '${roleName}'`
        );
        console.log(
          `📧 Emails de bodegueros:`,
          bodegueros
            .filter((m: any) => m.email)
            .map((m: any) => m.email)
            .join(", ")
        );
      }

      console.log("\n✅ ===== FIN DEL DEBUG =====\n");
    } catch (error: any) {
      console.error("\n❌ ===== ERROR EN DEBUG =====");
      console.error("Error:", error.response?.data || error.message);
      if (error.response?.status === 404) {
        console.error(
          `⚠️  Organización "${organizationId}" o rol "${roleName}" no encontrado`
        );
      }
      console.error(
        "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
      );
    }
  }

  /**
   * Gets a user by email address
   * @param email - Email address to search for
   * @returns User representation or null if not found
   */
  async getUserByEmail(email: string): Promise<any | null> {
    const token = await this.getToken();

    const response = await axios.get(
      `${this.baseUrl}/admin/realms/${this.realm}/users`,
      {
        params: { email, exact: true },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const users = response.data || [];
    return users.length > 0 ? users[0] : null;
  }

  /**
   * Creates a new user in Keycloak
   * @param userData - User data including email, enabled, emailVerified, requiredActions
   * @returns User ID
   */
  async createUser(userData: {
    email: string;
    enabled: boolean;
    emailVerified: boolean;
    requiredActions: string[];
    firstName?: string;
    lastName?: string;
  }): Promise<string> {
    const token = await this.getToken();

    const response = await axios.post(
      `${this.baseUrl}/admin/realms/${this.realm}/users`,
      {
        email: userData.email,
        username: userData.email, // Use email as username
        enabled: userData.enabled,
        emailVerified: userData.emailVerified,
        requiredActions: userData.requiredActions,
        firstName: userData.firstName,
        lastName: userData.lastName,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Extract user ID from Location header
    const location = response.headers.location;
    if (!location) {
      throw new Error("No se pudo obtener el ID del usuario creado");
    }

    const userId = location.split("/").pop();
    if (!userId) {
      throw new Error("No se pudo extraer el ID del usuario");
    }

    return userId;
  }

  /**
   * Sends an execute-actions-email to the user
   * This triggers Keycloak to send an email with action tokens (e.g., password reset)
   * @param userId - User ID in Keycloak
   * @param actions - Array of required actions (e.g., ['UPDATE_PASSWORD'])
   * @param options - Optional parameters (redirect_uri, client_id, lifespan)
   */
  async sendExecuteActionsEmail(
    userId: string,
    actions: string[],
    options?: {
      redirectUri?: string;
      clientId?: string;
      lifespan?: number;
    }
  ): Promise<void> {
    const token = await this.getToken();

    const params: any = {};
    if (options?.redirectUri) {
      params.redirect_uri = options.redirectUri;
    }
    if (options?.clientId) {
      params.client_id = options.clientId;
    }
    if (options?.lifespan) {
      params.lifespan = options.lifespan;
    }

    await axios.put(
      `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/execute-actions-email`,
      actions,
      {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  /**
   * Obtiene los emails de todos los warehouse managers de una organización
   * @param organizationId - ID de la organización en Keycloak
   * @param roleName - Nombre del rol a buscar (por defecto "warehouse_manager")
   * @returns Array de emails de los warehouse managers
   */
  async getBodeguerosByOrganization(
    organizationId: string,
    roleName: string = "warehouse_manager"
  ): Promise<string[]> {
    const token = await this.getToken();

    // Fetch 1: Obtener miembros de la organización
    const membersResponse = await axios.get(
      `${this.baseUrl}/admin/realms/${this.realm}/organizations/${organizationId}/members`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const members = membersResponse.data || [];

    if (members.length === 0) {
      return [];
    }

    // Fetch 2: Obtener información del rol
    const roleResponse = await axios.get(
      `${this.baseUrl}/admin/realms/${this.realm}/roles/${roleName}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const role = roleResponse.data;

    // Verificar si los miembros ya incluyen roles
    const firstMember = members[0];
    const hasRealmRoles = "realmRoles" in firstMember;

    let bodegueros: any[] = [];

    if (hasRealmRoles) {
      // Si los miembros SÍ tienen roles, filtrar directamente
      bodegueros = members.filter((member: any) => {
        const hasRole =
          member.realmRoles &&
          Array.isArray(member.realmRoles) &&
          member.realmRoles.includes(roleName);
        return hasRole;
      });
    } else {
      // Si los miembros NO tienen roles, hacer fetch para verificar
      const roleChecks = await Promise.all(
        members.map(async (member: any) => {
          try {
            const userRolesResponse = await axios.get(
              `${this.baseUrl}/admin/realms/${this.realm}/users/${member.id}/role-mappings/realm`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            const userRoles = userRolesResponse.data || [];
            const hasRole = userRoles.some(
              (r: any) => r.id === role.id || r.name === roleName
            );

            return { member, hasRole };
          } catch (error: any) {
            console.error(
              `Error verificando roles del miembro ${member.id}:`,
              error.response?.status || error.message
            );
            return { member, hasRole: false };
          }
        })
      );

      bodegueros = roleChecks
        .filter((check) => check.hasRole)
        .map((check) => check.member);
    }

    // Extraer emails válidos
    const emails = bodegueros
      .filter((m: any) => m.email && m.email.trim() !== "")
      .map((m: any) => m.email.trim());

    return emails;
  }
}

export const keycloakAdmin = new KeycloakAdmin();
