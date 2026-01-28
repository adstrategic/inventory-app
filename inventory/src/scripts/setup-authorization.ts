/**
 * Script para configurar Keycloak Authorization Services
 * Ejecutar con: yarn ts-node src/scripts/setup-authorization.ts
 */

import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "cima";
const KEYCLOAK_ADMIN_USER = process.env.KEYCLOAK_ADMIN_USER || "admin";
const KEYCLOAK_ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD || "admin";
const CLIENT_ID = "sicom-express-api";

interface AdminTokenResponse {
  access_token: string;
}

interface ClientRepresentation {
  id: string;
  clientId: string;
  bearerOnly?: boolean;
  publicClient?: boolean;
  serviceAccountsEnabled?: boolean;
  authorizationServicesEnabled?: boolean;
}

interface ClientSecretResponse {
  value: string;
  type: string;
}

interface ScopeRepresentation {
  name: string;
  displayName?: string;
  iconUri?: string;
}

interface ResourceRepresentation {
  name: string;
  displayName?: string;
  type?: string;
  uris?: string[];
  scopes?: ScopeRepresentation[];
}

interface PolicyRepresentation {
  name: string;
  type: string;
  logic?: string;
  decisionStrategy?: string;
  config?: {
    [key: string]: string; // Keycloak expects config as Map<String, String>
  };
}

interface PermissionRepresentation {
  name: string;
  type: string;
  resources?: string[];
  scopes?: string[];
  policies?: string[];
  decisionStrategy?: string;
}

class AuthorizationSetup {
  private accessToken: string = "";
  private clientUuid: string = "";
  private clientSecret: string = "";

  async getAdminToken(): Promise<string> {
    try {
      const response = await axios.post<AdminTokenResponse>(
        `${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`,
        new URLSearchParams({
          client_id: "admin-cli",
          username: KEYCLOAK_ADMIN_USER,
          password: KEYCLOAK_ADMIN_PASSWORD,
          grant_type: "password",
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      return response.data.access_token;
    } catch (error: any) {
      console.error("❌ Error obteniendo token de admin:", error.message);
      throw new Error("No se pudo autenticar con Keycloak");
    }
  }

  async getClientUuid(): Promise<string> {
    try {
      const response = await axios.get<ClientRepresentation[]>(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients`,
        {
          params: { clientId: CLIENT_ID },
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      if (response.data.length === 0) {
        throw new Error(`Cliente ${CLIENT_ID} no encontrado`);
      }

      return response.data[0].id;
    } catch (error: any) {
      console.error("❌ Error obteniendo UUID del cliente:", error.message);
      throw error;
    }
  }

  async updateClientConfiguration(): Promise<void> {
    try {
      // First, get current client config
      const getResponse = await axios.get<ClientRepresentation>(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      const currentConfig = getResponse.data;

      // Update client to enable authorization services
      const updatedConfig: Partial<ClientRepresentation> = {
        ...currentConfig,
        bearerOnly: false,
        publicClient: false,
        serviceAccountsEnabled: true,
        authorizationServicesEnabled: true,
      };

      await axios.put(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}`,
        updatedConfig,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Cliente actualizado: bearer-only → confidential");
      console.log("✅ Authorization Services habilitado");
    } catch (error: any) {
      console.error(
        "❌ Error actualizando cliente:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async getClientSecret(): Promise<string> {
    try {
      const response = await axios.get<ClientSecretResponse>(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/client-secret`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data.value;
    } catch (error: any) {
      console.error("❌ Error obteniendo client secret:", error.message);
      throw error;
    }
  }

  async createScope(scope: ScopeRepresentation): Promise<boolean> {
    try {
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/scope`,
        scope,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(`✅ Scope "${scope.name}" creado`);
      return true;
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log(`⚠️  Scope "${scope.name}" ya existe, omitiendo...`);
        return false;
      }
      console.error(
        `❌ Error creando scope "${scope.name}":`,
        error.response?.data || error.message
      );
      return false;
    }
  }

  async getScopeId(scopeName: string): Promise<string | null> {
    try {
      const response = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/scope`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      const scope = response.data.find((s: any) => s.name === scopeName);
      return scope?.id || null;
    } catch (error: any) {
      return null;
    }
  }

  async createResource(resource: ResourceRepresentation): Promise<boolean> {
    try {
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/resource`,
        resource,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(`✅ Resource "${resource.name}" creado`);
      return true;
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log(`⚠️  Resource "${resource.name}" ya existe, omitiendo...`);
        return false;
      }
      console.error(
        `❌ Error creando resource "${resource.name}":`,
        error.response?.data || error.message
      );
      return false;
    }
  }

  async getResourceId(resourceName: string): Promise<string | null> {
    try {
      const response = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/resource`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      const resource = response.data.find((r: any) => r.name === resourceName);
      return resource?.id || null;
    } catch (error: any) {
      return null;
    }
  }

  async getRoleId(roleName: string): Promise<string | null> {
    try {
      const response = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/roles/${roleName}`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      return response.data.id;
    } catch (error: any) {
      console.error(`⚠️  Error obteniendo role "${roleName}":`, error.message);
      return null;
    }
  }

  async createRolePolicy(
    policy: PolicyRepresentation,
    roleIds: string[]
  ): Promise<boolean> {
    try {
      // Keycloak expects config as Map<String, String>, so roles must be JSON-stringified
      const rolesArray = roleIds.map((id) => ({ id, required: false }));
      const rolesJsonString = JSON.stringify(rolesArray);

      const policyPayload = {
        name: policy.name,
        type: "role", // Type must be in payload, not URL
        logic: policy.logic || "POSITIVE",
        decisionStrategy: policy.decisionStrategy || "AFFIRMATIVE",
        config: {
          roles: rolesJsonString, // Must be a JSON string, not an object
        },
      };

      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/policy`,
        policyPayload,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(`✅ Policy "${policy.name}" creada`);
      return true;
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log(`⚠️  Policy "${policy.name}" ya existe, omitiendo...`);
        return false;
      }
      console.error(
        `❌ Error creando policy "${policy.name}":`,
        error.response?.data || error.message
      );
      if (error.response?.data) {
        console.error(
          "Detalles del error:",
          JSON.stringify(error.response.data, null, 2)
        );
      }
      return false;
    }
  }

  async getPolicyId(policyName: string): Promise<string | null> {
    try {
      const response = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/policy`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      const policy = response.data.find((p: any) => p.name === policyName);
      return policy?.id || null;
    } catch (error: any) {
      return null;
    }
  }

  async createScopePermission(
    permission: PermissionRepresentation
  ): Promise<boolean> {
    try {
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${this.clientUuid}/authz/resource-server/permission/scope`,
        permission,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(`✅ Permission "${permission.name}" creada`);
      return true;
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log(
          `⚠️  Permission "${permission.name}" ya existe, omitiendo...`
        );
        return false;
      }
      console.error(
        `❌ Error creando permission "${permission.name}":`,
        error.response?.data || error.message
      );
      return false;
    }
  }

  async setup(): Promise<void> {
    console.log(
      "🚀 ===== Configurando Keycloak Authorization Services =====\n"
    );
    console.log(`📍 Keycloak URL: ${KEYCLOAK_URL}`);
    console.log(`📍 Realm: ${REALM}`);
    console.log(`📍 Client: ${CLIENT_ID}\n`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    try {
      // Step 1: Get admin token
      console.log("🔐 Obteniendo token de administrador...");
      this.accessToken = await this.getAdminToken();
      console.log("✅ Token obtenido exitosamente\n");

      // Step 2: Get client UUID
      console.log(`🔍 Buscando cliente "${CLIENT_ID}"...`);
      this.clientUuid = await this.getClientUuid();
      console.log(`✅ Cliente encontrado (UUID: ${this.clientUuid})\n`);

      // Step 3: Update client configuration
      console.log("⚙️  Actualizando configuración del cliente...");
      await this.updateClientConfiguration();
      console.log("");

      // Step 4: Get client secret
      console.log("🔑 Obteniendo client secret...");
      this.clientSecret = await this.getClientSecret();
      console.log(`✅ Client secret obtenido\n`);

      // Step 5: Create scopes
      console.log("📝 Creando scopes...\n");
      const scopes: ScopeRepresentation[] = [
        { name: "create", displayName: "Create" },
        { name: "read", displayName: "Read" },
        { name: "update", displayName: "Update" },
        { name: "delete", displayName: "Delete" },
        { name: "emit", displayName: "Emit" },
        { name: "dispatch", displayName: "Dispatch" },
        { name: "void", displayName: "Void" },
        { name: "invite", displayName: "Invite" },
      ];

      for (const scope of scopes) {
        await this.createScope(scope);
      }
      console.log("");

      // Step 6: Create resources
      console.log("📦 Creando resources...\n");

      // Get scope IDs for resources
      const scopeIds = await Promise.all(
        scopes.map((s) => this.getScopeId(s.name))
      );

      const createScopeId = scopeIds[0];
      const readScopeId = scopeIds[1];
      const updateScopeId = scopeIds[2];
      const deleteScopeId = scopeIds[3];
      const emitScopeId = scopeIds[4];
      const dispatchScopeId = scopeIds[5];
      const voidScopeId = scopeIds[6];

      const resources: ResourceRepresentation[] = [
        {
          name: "dispatch-order",
          displayName: "Dispatch Orders",
          type: "urn:sicom:resources:dispatch-order",
          scopes: [
            { name: "create" },
            { name: "read" },
            { name: "update" },
            { name: "delete" },
            { name: "emit" },
            { name: "dispatch" },
            { name: "void" },
          ],
        },
        {
          name: "invoice",
          displayName: "Invoices",
          type: "urn:sicom:resources:invoice",
          scopes: [
            { name: "create" },
            { name: "read" },
            { name: "update" },
            { name: "delete" },
            { name: "emit" },
            { name: "void" },
          ],
        },
        {
          name: "inventory",
          displayName: "Inventory",
          type: "urn:sicom:resources:inventory",
          scopes: [
            { name: "create" },
            { name: "read" },
            { name: "update" },
            { name: "delete" },
          ],
        },
        {
          name: "client",
          displayName: "Clients",
          type: "urn:sicom:resources:client",
          scopes: [
            { name: "create" },
            { name: "read" },
            { name: "update" },
            { name: "delete" },
          ],
        },
        {
          name: "supplier",
          displayName: "Suppliers",
          type: "urn:sicom:resources:supplier",
          scopes: [
            { name: "create" },
            { name: "read" },
            { name: "update" },
            { name: "delete" },
          ],
        },
        {
          name: "user",
          displayName: "Users",
          type: "urn:sicom:resources:user",
          scopes: [{ name: "read" }, { name: "invite" }],
        },
      ];

      for (const resource of resources) {
        await this.createResource(resource);
      }
      console.log("");

      // Step 7: Get role IDs
      console.log("👥 Obteniendo IDs de roles...");
      const orgAdminRoleId = await this.getRoleId("org_admin");
      const warehouseManagerRoleId = await this.getRoleId("warehouse_manager");

      if (!orgAdminRoleId) {
        throw new Error(
          "Rol 'org_admin' no encontrado. Ejecuta primero el script de creación de roles."
        );
      }
      if (!warehouseManagerRoleId) {
        throw new Error(
          "Rol 'warehouse_manager' no encontrado. Ejecuta primero el script de creación de roles."
        );
      }
      console.log("✅ Roles encontrados\n");

      // Step 8: Create policies
      console.log("📋 Creando policies...\n");

      // Policy 1: admin-only-policy
      await this.createRolePolicy(
        {
          name: "admin-only-policy",
          type: "role",
          logic: "POSITIVE",
          decisionStrategy: "UNANIMOUS",
        },
        [orgAdminRoleId]
      );

      // Policy 2: warehouse-or-admin-policy
      await this.createRolePolicy(
        {
          name: "warehouse-or-admin-policy",
          type: "role",
          logic: "POSITIVE",
          decisionStrategy: "AFFIRMATIVE",
        },
        [warehouseManagerRoleId, orgAdminRoleId]
      );
      console.log("");

      // Step 9: Get policy IDs
      const adminPolicyId = await this.getPolicyId("admin-only-policy");
      const warehouseOrAdminPolicyId = await this.getPolicyId(
        "warehouse-or-admin-policy"
      );

      if (!adminPolicyId || !warehouseOrAdminPolicyId) {
        throw new Error("No se pudieron obtener los IDs de las policies");
      }

      // Step 10: Get resource IDs
      const dispatchOrderResourceId = await this.getResourceId(
        "dispatch-order"
      );
      const invoiceResourceId = await this.getResourceId("invoice");
      const inventoryResourceId = await this.getResourceId("inventory");
      const clientResourceId = await this.getResourceId("client");
      const supplierResourceId = await this.getResourceId("supplier");
      const userResourceId = await this.getResourceId("user");

      // Step 11: Create permissions
      console.log("🔐 Creando permissions...\n");

      // Dispatch Order Permissions
      await this.createScopePermission({
        name: "dispatch-order-warehouse-access",
        type: "scope",
        resources: dispatchOrderResourceId
          ? [dispatchOrderResourceId]
          : undefined,
        scopes: ["create", "read", "dispatch"],
        policies: [warehouseOrAdminPolicyId],
        decisionStrategy: "AFFIRMATIVE",
      });

      await this.createScopePermission({
        name: "dispatch-order-admin-access",
        type: "scope",
        resources: dispatchOrderResourceId
          ? [dispatchOrderResourceId]
          : undefined,
        scopes: ["update", "delete", "emit", "void"],
        policies: [adminPolicyId],
        decisionStrategy: "UNANIMOUS",
      });

      // Invoice Permissions
      await this.createScopePermission({
        name: "invoice-full-access",
        type: "scope",
        resources: invoiceResourceId ? [invoiceResourceId] : undefined,
        scopes: ["create", "read", "update", "delete", "emit", "void"],
        policies: [adminPolicyId],
        decisionStrategy: "UNANIMOUS",
      });

      // Inventory Permissions
      await this.createScopePermission({
        name: "inventory-read-access",
        type: "scope",
        resources: inventoryResourceId ? [inventoryResourceId] : undefined,
        scopes: ["read"],
        policies: [warehouseOrAdminPolicyId],
        decisionStrategy: "AFFIRMATIVE",
      });

      await this.createScopePermission({
        name: "inventory-manage-access",
        type: "scope",
        resources: inventoryResourceId ? [inventoryResourceId] : undefined,
        scopes: ["create", "update", "delete"],
        policies: [adminPolicyId],
        decisionStrategy: "UNANIMOUS",
      });

      // Client Permissions
      await this.createScopePermission({
        name: "client-full-access",
        type: "scope",
        resources: clientResourceId ? [clientResourceId] : undefined,
        scopes: ["create", "read", "update", "delete"],
        policies: [adminPolicyId],
        decisionStrategy: "UNANIMOUS",
      });

      // Supplier Permissions
      await this.createScopePermission({
        name: "supplier-full-access",
        type: "scope",
        resources: supplierResourceId ? [supplierResourceId] : undefined,
        scopes: ["create", "read", "update", "delete"],
        policies: [adminPolicyId],
        decisionStrategy: "UNANIMOUS",
      });

      // User Permissions
      await this.createScopePermission({
        name: "user-invite-access",
        type: "scope",
        resources: userResourceId ? [userResourceId] : undefined,
        scopes: ["invite"],
        policies: [adminPolicyId],
        decisionStrategy: "UNANIMOUS",
      });

      console.log("");

      // Step 12: Output configuration
      console.log("✅ ===== CONFIGURACIÓN COMPLETADA =====\n");
      console.log("📋 RESUMEN:\n");
      console.log(`   - Scopes creados: ${scopes.length}`);
      console.log(`   - Resources creados: ${resources.length}`);
      console.log(`   - Policies creadas: 2`);
      console.log(`   - Permissions creadas: 8\n`);

      console.log("🔑 ===== CONFIGURACIÓN REQUERIDA =====\n");
      console.log("1. Agrega esta variable de entorno a tu archivo .env:\n");
      console.log(`   KEYCLOAK_CLIENT_SECRET=${this.clientSecret}\n`);

      console.log("2. Actualiza keycloak.json con:\n");
      console.log(
        JSON.stringify(
          {
            realm: REALM,
            "auth-server-url": "${KEYCLOAK_URL}",
            "ssl-required": "external",
            resource: CLIENT_ID,
            credentials: {
              secret: "${KEYCLOAK_CLIENT_SECRET}",
            },
            "confidential-port": 0,
          },
          null,
          2
        )
      );
      console.log("\n");

      console.log(
        "3. Actualiza src/config/keycloak.ts para incluir el secret\n"
      );
      console.log("✅ ===== PROCESO COMPLETADO =====\n");
    } catch (error: any) {
      console.error("\n❌ ===== ERROR =====\n");
      console.error("Error:", error.message);
      if (error.response?.data) {
        console.error(
          "Detalles:",
          JSON.stringify(error.response.data, null, 2)
        );
      }
      process.exit(1);
    }
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  const setup = new AuthorizationSetup();
  setup.setup();
}
