// Archivo: src/scripts/debug-organization-flow.ts
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "sicom";

class OrganizationFlowDebugger {
  private token: string = "";

  async getAdminToken() {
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
    this.token = response.data.access_token;
    return this.token;
  }

  async simulateFullFlow(userEmail: string) {
    console.log("🔍 SIMULANDO FLUJO COMPLETO DE CREACIÓN DE ORGANIZACIÓN\n");
    // console.log('='  60 + '\n')

    try {
      await this.getAdminToken();

      // 1. Buscar usuario
      console.log("1️⃣ BUSCANDO USUARIO...");
      const user = await this.findUser(userEmail);
      if (!user) {
        console.log("❌ Usuario no encontrado");
        return;
      }
      console.log(`✅ Usuario encontrado: ${user.id}`);
      console.log(
        `   - Atributos actuales: ${JSON.stringify(user.attributes || {})}\n`
      );

      // 2. Simular creación de organización
      console.log("2️⃣ SIMULANDO CREACIÓN DE ORGANIZACIÓN...");
      const orgId = await this.createTestOrganization();
      console.log(`✅ Organización creada: ${orgId}\n`);

      // 3. Agregar usuario como miembro
      console.log("3️⃣ AGREGANDO USUARIO COMO MIEMBRO...");
      await this.addUserToOrganization(user.id, orgId);
      console.log("✅ Usuario agregado como miembro\n");

      // 4. Actualizar atributos del usuario
      console.log("4️⃣ ACTUALIZANDO ATRIBUTOS DEL USUARIO...");
      await this.updateUserAttributes(user.id, orgId);
      console.log("✅ Atributos actualizados\n");

      // 5. Verificar todo
      console.log("5️⃣ VERIFICANDO RESULTADO FINAL...");
      await this.verifyFinalState(user.id, orgId);
    } catch (error: any) {
      console.error("❌ Error:", error.response?.data || error.message);
    }
  }

  async findUser(email: string) {
    const response = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users?email=${email}`,
      {
        headers: { Authorization: `Bearer ${this.token}` },
      }
    );
    return response.data[0];
  }

  async createTestOrganization() {
    const orgName = `test-org-${Date.now()}`;
    const response = await axios.post(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations`,
      {
        name: orgName,
        alias: orgName,
        enabled: true,
        domains: [{ name: `${orgName}.local`, verified: false }],
      },
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const orgId = response.headers.location?.split("/").pop();
    return orgId;
  }

  async addUserToOrganization(userId: string, orgId: string) {
    // Probar el método que funciona (enviar solo el ID como string)
    await axios.post(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members`,
      userId,
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
      }
    );
  }

  async updateUserAttributes(userId: string, orgId: string) {
    // Primero obtener el usuario actualizado
    const userResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`,
      {
        headers: { Authorization: `Bearer ${this.token}` },
      }
    );

    const user = userResponse.data;
    console.log(
      `   - Atributos antes: ${JSON.stringify(user.attributes || {})}`
    );

    // Actualizar con organizationId
    const updatedUser = {
      ...user,
      attributes: {
        ...(user.attributes || {}),
        organizationId: [orgId],
      },
    };

    // Asegurarnos de que los atributos se envíen como un objeto
    const requestBody = {
      ...updatedUser,
      attributes: {
        ...updatedUser.attributes,
        organizationId: [orgId],
      },
    };

    await axios.put(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`,
      requestBody,
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Verificar que se actualizó
    const verifyResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`,
      {
        headers: { Authorization: `Bearer ${this.token}` },
      }
    );

    console.log(
      `   - Atributos después: ${JSON.stringify(
        verifyResponse.data.attributes || {}
      )}`
    );
  }

  async verifyFinalState(userId: string, orgId: string) {
    // Verificar usuario
    const userResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}`,
      {
        headers: { Authorization: `Bearer ${this.token}` },
      }
    );

    const user = userResponse.data;
    const hasOrgAttribute = user.attributes?.organizationId?.[0] === orgId;

    console.log(`\n📊 ESTADO FINAL:`);
    console.log(
      `   - Usuario tiene atributo organizationId: ${
        hasOrgAttribute ? "✅" : "❌"
      }`
    );
    if (hasOrgAttribute) {
      console.log(`   - Valor: ${user.attributes.organizationId[0]}`);
    }

    // Verificar membresía
    try {
      const membersResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}/members`,
        {
          headers: { Authorization: `Bearer ${this.token}` },
        }
      );

      const isMember = membersResponse.data.some(
        (member: any) => member.id === userId
      );
      console.log(
        `   - Usuario es miembro de la organización: ${isMember ? "✅" : "❌"}`
      );
    } catch (error) {
      console.log(`   - Error verificando membresía: ❌`);
    }

    // Verificar mappers
    console.log(`\n🔧 VERIFICANDO CONFIGURACIÓN DE MAPPERS:`);
    await this.verifyMappers();

    // Limpiar organización de prueba
    console.log(`\n🧹 Limpiando organización de prueba...`);
    try {
      await axios.delete(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${orgId}`,
        {
          headers: { Authorization: `Bearer ${this.token}` },
        }
      );
      console.log("✅ Organización de prueba eliminada");
    } catch (error) {
      console.log("⚠️  No se pudo eliminar la organización de prueba");
    }
  }

  async verifyMappers() {
    const clientsResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/clients?clientId=sicom-nextjs`,
      {
        headers: { Authorization: `Bearer ${this.token}` },
      }
    );

    if (clientsResponse.data.length === 0) {
      console.log("❌ Cliente sicom-nextjs no encontrado");
      return;
    }

    const client = clientsResponse.data[0];
    const mappersResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${client.id}/protocol-mappers/models`,
      {
        headers: { Authorization: `Bearer ${this.token}` },
      }
    );

    const orgIdMapper = mappersResponse.data.find(
      (m: any) => m.name === "organization-id-mapper"
    );

    if (orgIdMapper) {
      console.log("✅ Mapper organization-id-mapper encontrado");
      console.log(`   - Tipo: ${orgIdMapper.protocolMapper}`);
      console.log(
        `   - Atributo de usuario: ${orgIdMapper.config["user.attribute"]}`
      );
      console.log(`   - Nombre del claim: ${orgIdMapper.config["claim.name"]}`);
      console.log(
        `   - En access token: ${orgIdMapper.config["access.token.claim"]}`
      );
    } else {
      console.log("❌ Mapper organization-id-mapper NO encontrado");
    }
  }
}

// Ejecutar
const userEmail = process.argv[2] || "nikofoque@gmail.com";
const debuggerInstance = new OrganizationFlowDebugger();

console.log(`Email del usuario: ${userEmail}`);
console.log(`Keycloak URL: ${KEYCLOAK_URL}`);
console.log(`Realm: ${REALM}\n`);

debuggerInstance.simulateFullFlow(userEmail);
