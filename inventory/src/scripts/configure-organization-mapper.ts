// ===================================
// SCRIPT PARA CONFIGURAR ORGANIZATION MAPPER
// ===================================
// Archivo: src/scripts/configure-organization-mapper.ts

import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "sicom";

async function getAdminToken() {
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
}

async function configureOrganizationMapper() {
  console.log("🔧 Configurando Organization Mapper en Keycloak...\n");

  try {
    const token = await getAdminToken();

    // 1. Obtener el cliente
    const clientsResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/clients?clientId=sicom-nextjs`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (clientsResponse.data.length === 0) {
      throw new Error("Cliente sicom-nextjs no encontrado");
    }

    const client = clientsResponse.data[0];
    console.log(`✅ Cliente encontrado: ${client.id}`);

    // 2. Crear mapper para organización en access token
    const organizationMapper = {
      name: "organization-mapper",
      protocol: "openid-connect",
      protocolMapper: "oidc-hardcoded-claim-mapper",
      consentRequired: false,
      config: {
        "claim.name": "organization",
        "jsonType.label": "JSON",
        "access.token.claim": "true",
        "id.token.claim": "true",
        "userinfo.token.claim": "true",
        multivalued: "false",
      },
    };

    try {
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${client.id}/protocol-mappers/models`,
        organizationMapper,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("✅ Organization mapper creado");
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log("⚠️  Organization mapper ya existe");
      } else {
        throw error;
      }
    }

    // 3. Crear mapper para organización ID
    const orgIdMapper = {
      name: "organization-id-mapper",
      protocol: "openid-connect",
      protocolMapper: "oidc-usermodel-attribute-mapper",
      consentRequired: false,
      config: {
        "user.attribute": "organizationId",
        "claim.name": "organizationId",
        "jsonType.label": "String",
        "access.token.claim": "true",
        "id.token.claim": "true",
        "userinfo.token.claim": "true",
        multivalued: "false",
      },
    };

    try {
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${client.id}/protocol-mappers/models`,
        orgIdMapper,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("✅ Organization ID mapper creado");
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log("⚠️  Organization ID mapper ya existe");
      } else {
        throw error;
      }
    }

    // 4. Actualizar scope del cliente para incluir organization
    const scopeUpdate = {
      ...client,
      defaultClientScopes: [
        ...(client.defaultClientScopes || []),
        "organization",
      ].filter((v, i, a) => a.indexOf(v) === i), // Eliminar duplicados
    };

    await axios.put(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${client.id}`,
      scopeUpdate,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log("✅ Scopes del cliente actualizados");

    console.log(
      "\n✅ Configuración completada. Los usuarios deberán cerrar sesión y volver a iniciar para ver los cambios."
    );
  } catch (error: any) {
    console.error("❌ Error:", error.response?.data || error.message);
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  configureOrganizationMapper();
}
