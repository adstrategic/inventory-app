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

    try {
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
      console.log("✅ Usuario agregado a la organización exitosamente");
    } catch (error: any) {
      console.error(
        "Error agregando usuario a organización:",
        error.response?.data || error
      );

      // Si el error es porque el usuario ya es miembro, no es crítico
      if (error.response?.status === 409) {
        console.log("Usuario ya es miembro de la organización");
        return;
      }

      throw new Error("Error al agregar usuario a la organización");
    }
  }

  async assignRolesToUser(userId: string, roleNames: string[]): Promise<void> {
    const token = await this.getToken();

    try {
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
        throw new Error("No se encontraron los roles especificados");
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
    } catch (error: any) {
      console.error("Error asignando roles:", error.response?.data || error);
      throw new Error("Error al asignar roles al usuario");
    }
  }

  async removeUserFromOrganization(
    userId: string,
    organizationId: string
  ): Promise<void> {
    const token = await this.getToken();

    try {
      await axios.delete(
        `${this.baseUrl}/admin/realms/${this.realm}/organizations/${organizationId}/members/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error: any) {
      console.error(
        "Error removiendo usuario de organización:",
        error.response?.data || error
      );
      throw new Error("Error al remover usuario de la organización");
    }
  }
}

export const keycloakAdmin = new KeycloakAdmin();
