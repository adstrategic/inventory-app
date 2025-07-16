// Archivo: src/scripts/debug-organizations.ts
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "sicom";

async function getAdminToken() {
  try {
    const response = await axios.post(
      `${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`,
      new URLSearchParams({
        client_id: "admin-cli",
        username: process.env.KEYCLOAK_ADMIN_USER || "admin",
        password: process.env.KEYCLOAK_ADMIN_PASSWORD || "admin123",
        grant_type: "password",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    return response.data.access_token;
  } catch (error) {
    console.error("Error obteniendo token:", error);
    throw error;
  }
}

async function testOrganizationsAPI() {
  console.log("🔍 Probando API de Organizaciones de Keycloak...\n");

  try {
    const token = await getAdminToken();
    console.log("✅ Token de admin obtenido\n");

    // 1. Verificar si las organizaciones están habilitadas
    console.log("1. Verificando configuración del realm...");
    try {
      const realmResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("   - Realm:", realmResponse.data.realm);
      console.log(
        "   - Organizaciones habilitadas:",
        realmResponse.data.attributes?.["organizations.enabled"] ||
          "No configurado"
      );
    } catch (error: any) {
      console.error(
        "❌ Error obteniendo información del realm:",
        error.response?.status
      );
    }

    // 2. Listar organizaciones existentes
    console.log("\n2. Listando organizaciones existentes...");
    try {
      const orgsResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log(`   - Total de organizaciones: ${orgsResponse.data.length}`);
      orgsResponse.data.forEach((org: any) => {
        console.log(`   - ${org.name} (ID: ${org.id})`);
      });
    } catch (error: any) {
      console.error(
        "❌ Error listando organizaciones:",
        error.response?.status,
        error.response?.data
      );
    }

    // 3. Probar creación de organización
    console.log("\n3. Probando creación de organización...");
    const testOrgName = `test-org-${Date.now()}`;
    try {
      const createResponse = await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations`,
        {
          name: testOrgName,
          alias: testOrgName,
          enabled: true,
          attributes: [{ address: "", phone: "" }],
          domains: [{ name: "test.local", verified: false }], // Dominio requerido
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const orgId = createResponse.headers.location?.split("/").pop();
      console.log(`   ✅ Organización creada: ${orgId}`);

      // 4. Probar endpoints de miembros
      console.log("\n4. Probando endpoints de miembros...");

      // Primero, obtener un usuario de prueba
      const usersResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/users?first=0&max=1`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (usersResponse.data.length > 0) {
        const testUser = usersResponse.data[0];
        console.log(
          `   - Usuario de prueba: ${testUser.username} (ID: ${testUser.id})`
        );

        // Intentar diferentes formas de agregar el usuario
        console.log("\n   Probando diferentes métodos para agregar miembro:");

        // Método 1: POST con id en el body
        try {
          await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members`,
            { id: testUser.id },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("   ✅ Método 1 (POST con id): Exitoso");
        } catch (error: any) {
          console.log(
            "   ❌ Método 1 (POST con id):",
            error.response?.status,
            error.response?.data
          );
        }

        // Método 2: POST con userId en el body
        try {
          await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members`,
            { userId: testUser.id },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("   ✅ Método 2 (POST con userId): Exitoso");
        } catch (error: any) {
          console.log(
            "   ❌ Método 2 (POST con userId):",
            error.response?.status,
            error.response?.data
          );
        }

        // Método 3: POST con array de IDs
        try {
          await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members`,
            [testUser.id],
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("   ✅ Método 3 (POST con array): Exitoso");
        } catch (error: any) {
          console.log(
            "   ❌ Método 3 (POST con array):",
            error.response?.status,
            error.response?.data
          );
        }

        // Método 4: POST solo el ID como string
        try {
          await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members`,
            testUser.id,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("   ✅ Método 4 (POST string ID): Exitoso");
        } catch (error: any) {
          console.log(
            "   ❌ Método 4 (POST string ID):",
            error.response?.status,
            error.response?.data
          );
        }

        // Método 5: POST en la URL con body vacío
        try {
          await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members/${testUser.id}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("   ✅ Método 5 (POST en URL): Exitoso");
        } catch (error: any) {
          console.log(
            "   ❌ Método 5 (POST en URL):",
            error.response?.status,
            error.response?.data
          );
        }
      }

      // Limpiar: eliminar organización de prueba
      console.log("\n5. Limpiando organización de prueba...");
      await axios.delete(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("   ✅ Organización de prueba eliminada");
    } catch (error: any) {
      console.error(
        "❌ Error en pruebas:",
        error.response?.status,
        error.response?.data
      );
    }
  } catch (error) {
    console.error("❌ Error general:", error);
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  testOrganizationsAPI();
}

export { testOrganizationsAPI };
