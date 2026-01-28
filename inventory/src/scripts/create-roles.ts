/**
 * Script para crear roles en Keycloak
 * Ejecutar con: yarn ts-node src/scripts/create-roles.ts
 */

import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "cima";
const KEYCLOAK_ADMIN_USER = process.env.KEYCLOAK_ADMIN_USER || "admin";
const KEYCLOAK_ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD || "admin";

interface Role {
  name: string;
  description: string;
}

const ROLES_TO_CREATE: Role[] = [
  {
    name: "admin",
    description: "Administrador del sistema con acceso completo",
  },
  {
    name: "vendedor",
    description:
      "Usuario de ventas con acceso a módulos de facturación y clientes",
  },
  {
    name: "bodeguero",
    description: "Usuario de bodega con acceso a inventario y despachos",
  },
];

async function getAdminToken(): Promise<string> {
  try {
    const response = await axios.post(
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

async function createRole(token: string, role: Role): Promise<boolean> {
  try {
    await axios.post(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/roles`,
      {
        name: role.name,
        description: role.description,
        composite: false, // No es un rol compuesto
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(`✅ Rol "${role.name}" creado exitosamente`);
    return true;
  } catch (error: any) {
    if (error.response?.status === 409) {
      console.log(`⚠️  Rol "${role.name}" ya existe, omitiendo...`);
      return false;
    }

    console.error(
      `❌ Error creando rol "${role.name}":`,
      error.response?.data || error.message
    );
    return false;
  }
}

async function listExistingRoles(token: string): Promise<string[]> {
  try {
    const response = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/roles`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.map((role: any) => role.name);
  } catch (error: any) {
    console.error("❌ Error listando roles:", error.message);
    return [];
  }
}

async function main() {
  console.log("🚀 ===== Creando Roles en Keycloak =====\n");
  console.log(`📍 Keycloak URL: ${KEYCLOAK_URL}`);
  console.log(`📍 Realm: ${REALM}\n`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  try {
    // 1. Obtener token de admin
    console.log("🔐 Obteniendo token de administrador...");
    const token = await getAdminToken();
    console.log("✅ Token obtenido exitosamente\n");

    // 2. Listar roles existentes
    console.log("📋 Listando roles existentes...");
    const existingRoles = await listExistingRoles(token);
    console.log(
      `✅ Roles existentes (${existingRoles.length}):`,
      existingRoles.join(", ")
    );
    console.log("");

    // 3. Crear roles
    console.log("📝 Creando roles...\n");
    let created = 0;
    let skipped = 0;

    for (const role of ROLES_TO_CREATE) {
      const wasCreated = await createRole(token, role);
      if (wasCreated) {
        created++;
      } else {
        skipped++;
      }
    }

    // 4. Verificar roles creados
    console.log("\n🔍 Verificando roles creados...");
    const finalRoles = await listExistingRoles(token);
    const newRoles = ROLES_TO_CREATE.map((r) => r.name).filter((name) =>
      finalRoles.includes(name)
    );

    console.log("\n✅ ===== RESUMEN =====\n");
    console.log(`📊 Roles creados: ${created}`);
    console.log(`⏭️  Roles omitidos (ya existían): ${skipped}`);
    console.log(`📋 Total de roles en el realm: ${finalRoles.length}`);
    console.log("\n✅ Roles configurados:");
    newRoles.forEach((roleName) => {
      const roleInfo = ROLES_TO_CREATE.find((r) => r.name === roleName);
      console.log(`   - ${roleName}: ${roleInfo?.description || ""}`);
    });

    console.log("\n✅ ===== PROCESO COMPLETADO =====\n");
  } catch (error: any) {
    console.error("\n❌ ===== ERROR =====\n");
    console.error("Error:", error.message);
    process.exit(1);
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  main();
}
