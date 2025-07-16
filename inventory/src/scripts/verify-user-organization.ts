// Archivo: src/scripts/verify-user-organization.ts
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

async function verifyUserOrganization(userEmail: string) {
  console.log(`🔍 Verificando usuario y organización para: ${userEmail}\n`);

  try {
    const token = await getAdminToken();

    // 1. Buscar usuario por email
    const usersResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users?email=${userEmail}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (usersResponse.data.length === 0) {
      console.log("❌ Usuario no encontrado");
      return;
    }

    const user = usersResponse.data[0];
    console.log(`✅ Usuario encontrado:`);
    console.log(`   - ID: ${user.id}`);
    console.log(`   - Username: ${user.username}`);
    console.log(`   - Email: ${user.email}`);

    // 2. Verificar atributos del usuario
    console.log(`\n📋 Atributos del usuario:`);
    if (user.attributes) {
      Object.entries(user.attributes).forEach(([key, value]) => {
        console.log(`   - ${key}: ${JSON.stringify(value)}`);
      });
    } else {
      console.log("   - Sin atributos");
    }

    // 3. Verificar organizaciones del usuario
    console.log(`\n🏢 Verificando organizaciones:`);
    try {
      // Obtener todas las organizaciones
      const orgsResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      let userOrgs = [];

      // Verificar en cada organización si el usuario es miembro
      for (const org of orgsResponse.data) {
        try {
          const membersResponse = await axios.get(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/organizations/${org.id}/members`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          const isMember = membersResponse.data.some(
            (member: any) => member.id === user.id
          );

          if (isMember) {
            userOrgs.push(org);
            console.log(`   ✅ Es miembro de: ${org.name} (ID: ${org.id})`);
          }
        } catch (error) {
          // Ignorar errores de organizaciones individuales
        }
      }

      if (userOrgs.length === 0) {
        console.log("   ❌ No es miembro de ninguna organización");
      }
    } catch (error: any) {
      console.error(
        "   ❌ Error verificando organizaciones:",
        error.response?.status
      );
    }

    // 4. Verificar mappers del cliente
    console.log(`\n🔧 Verificando mappers del cliente:`);
    const clientsResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/clients?clientId=sicom-nextjs`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (clientsResponse.data.length > 0) {
      const client = clientsResponse.data[0];

      const mappersResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${client.id}/protocol-mappers/models`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const orgMappers = mappersResponse.data.filter((mapper: any) =>
        mapper.name.includes("organization")
      );

      if (orgMappers.length > 0) {
        console.log(`   ✅ Mappers de organización encontrados:`);
        orgMappers.forEach((mapper: any) => {
          console.log(`      - ${mapper.name} (${mapper.protocolMapper})`);
        });
      } else {
        console.log("   ❌ No se encontraron mappers de organización");
      }
    }

    // 5. Sugerencias
    console.log(`\n💡 Sugerencias:`);
    if (!user.attributes?.organizationId) {
      console.log(
        "   - El atributo organizationId no está configurado en el usuario"
      );
      console.log(
        "   - Ejecuta el flujo de creación/unión a organización nuevamente"
      );
    }

    console.log("\n📝 Para solucionar el problema del token:");
    console.log(
      "   1. Verifica que el usuario tenga el atributo organizationId"
    );
    console.log("   2. Verifica que los mappers estén creados correctamente");
    console.log("   3. Cierra sesión y vuelve a iniciar");
    console.log(
      "   4. Si no funciona, considera usar el enfoque alternativo (API call)"
    );
  } catch (error: any) {
    console.error("❌ Error:", error.response?.data || error.message);
  }
}

// Ejecutar con el email del usuario
const userEmail = process.argv[2] || "nikofoque@gmail.com";
verifyUserOrganization(userEmail);

// Uso: npx ts-node src/scripts/verify-user-organization.ts nikofoque@gmail.com
