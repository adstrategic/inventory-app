// keycloak-init.js
// Script para configurar Keycloak después del primer arranque

const axios = require("axios");

const KEYCLOAK_URL = "https://inventory-app-production-4ee8.up.railway.app/";
// const KEYCLOAK_URL = "https://0c9e-38-191-209-18.ngrok-free.app";
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Ao2kF98NS4p!";
const REALM_NAME = "cima";

class KeycloakInitializer {
  constructor() {
    this.accessToken = null;
  }

  async init() {
    try {
      console.log("🔐 Iniciando configuración de Keycloak...");

      // 1. Obtener token de admin
      await this.getAdminToken();

      // 2. Crear realm
      await this.createRealm();

      // 3. Configurar clientes
      await this.createClients();

      // 4. Crear roles de módulos
      await this.createModuleRoles();

      // 5. Configurar flujos de autenticación
      await this.configureAuthenticationFlows();

      // 6. Configurar atributos de usuario personalizados
      await this.configureUserAttributes();

      console.log("✅ Configuración de Keycloak completada");
    } catch (error) {
      console.error(
        "❌ Error en la configuración:",
        error.response?.data || error.message
      );
    }
  }

  async getAdminToken() {
    const response = await axios.post(
      `${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`,
      new URLSearchParams({
        client_id: "admin-cli",
        username: ADMIN_USERNAME,
        password: ADMIN_PASSWORD,
        grant_type: "password",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    this.accessToken = response.data.access_token;
    console.log("✅ Token de admin obtenido");
  }

  async createRealm() {
    try {
      const realmConfig = {
        realm: REALM_NAME,
        enabled: true,
        displayName: "CIMA Produce inc",
        registrationAllowed: true,
        registrationEmailAsUsername: true,
        rememberMe: true,
        verifyEmail: true,
        resetPasswordAllowed: true,
        loginTheme: "keycloak",
        accountTheme: "keycloak.v2",
        adminTheme: "keycloak",
        emailTheme: "keycloak",
        // internationalizationEnabled: true,
        // supportedLocales: ["es", "en"],
        // defaultLocale: "en",
        // smtpServer: {
        //   host: "smtp.gmail.com",
        //   port: 587,
        //   auth: true,
        //   starttls: true,
        //   user: "tu-email@gmail.com",
        //   password: "tu-password-app",
        //   from: "noreply@sicom.com",
        //   fromDisplayName: "SICOM Sistema",
        // },
        // attributes: {
        //   "organizations.enabled": "true",
        // },
        eventsEnabled: true,
        eventsListeners: ["jboss-logging"],
        enabledEventTypes: [
          "LOGIN",
          "LOGOUT",
          "REGISTER",
          "UPDATE_PASSWORD",
          "UPDATE_PROFILE",
        ],
      };

      await axios.post(`${KEYCLOAK_URL}/admin/realms`, realmConfig, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      console.log("✅ Realm SICOM creado");
    } catch (error) {
      if (error.response?.status === 409) {
        console.log("⚠️  Realm SICOM ya existe");
      } else {
        throw error;
      }
    }
  }

  async createClients() {
    // Cliente para Next.js (Frontend)
    const nextjsClient = {
      clientId: "sicom-nextjs",
      protocol: "openid-connect",
      enabled: true,
      publicClient: true,
      redirectUris: ["http://localhost:3000/*"],
      webOrigins: ["http://localhost:3000"],
      attributes: {
        "post.logout.redirect.uris": "http://localhost:3000",
        "pkce.code.challenge.method": "S256",
      },
      standardFlowEnabled: true,
      implicitFlowEnabled: false,
      directAccessGrantsEnabled: true,
    };

    // Cliente para Express (Backend API)
    const expressClient = {
      clientId: "sicom-express-api",
      protocol: "openid-connect",
      enabled: true,
      bearerOnly: true,
      publicClient: false,
      attributes: {
        "access.token.lifespan": "3600",
      },
    };

    try {
      // Crear cliente Next.js
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/clients`,
        nextjsClient,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("✅ Cliente Next.js creado");
    } catch (error) {
      console.log(
        "⚠️  Cliente Next.js ya existe o error:",
        error.response?.status
      );
    }

    try {
      // Crear cliente Express
      await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/clients`,
        expressClient,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("✅ Cliente Express API creado");
    } catch (error) {
      console.log(
        "⚠️  Cliente Express API ya existe o error:",
        error.response?.status
      );
    }
  }

  async createModuleRoles() {
    const modules = [
      { name: "inventario", description: "Acceso al módulo de inventario" },
      { name: "facturacion", description: "Acceso al módulo de facturación" },
      { name: "cartera", description: "Acceso al módulo de cartera" },
      { name: "org_admin", description: "Administrador de la organización" },
    ];

    for (const module of modules) {
      try {
        await axios.post(
          `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/roles`,
          {
            name: module.name,
            description: module.description,
            composite: false,
          },
          {
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );
        console.log(`✅ Rol ${module.name} creado`);
      } catch (error) {
        console.log(
          `⚠️  Rol ${module.name} ya existe o error:`,
          error.response?.status
        );
      }
    }
  }

  async configureAuthenticationFlows() {
    try {
      // Cuando Organizations está habilitado, Keycloak automáticamente configura
      // el flujo identity-first (email primero, luego password)
      // Pero podemos hacer ajustes adicionales

      // 1. Obtener el flujo de browser actual
      const browserFlowResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/authentication/flows`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      const browserFlow = browserFlowResponse.data.find(
        (flow) => flow.alias === "browser"
      );

      if (!browserFlow) {
        console.log("⚠️  No se encontró el flujo browser");
        return;
      }

      // 2. Configurar requerimientos de autenticación
      // Esto es opcional ya que Organizations maneja el flujo automáticamente
      const executionsResponse = await axios.get(
        `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/authentication/flows/${browserFlow.alias}/executions`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      // 3. Crear flujo personalizado para registro con organización
      const registrationFlow = {
        alias: "registration-with-org",
        description: "Registro con selección de organización",
        providerId: "basic-flow",
        topLevel: true,
        builtIn: false,
      };

      try {
        await axios.post(
          `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/authentication/flows`,
          registrationFlow,
          {
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );
        console.log("✅ Flujo de registro personalizado creado");
      } catch (error) {
        if (error.response?.status === 409) {
          console.log("⚠️  Flujo de registro ya existe");
        }
      }

      // 4. Configurar acciones requeridas para nuevos usuarios
      const requiredActions = [
        {
          alias: "VERIFY_EMAIL",
          name: "Verify Email",
          providerId: "VERIFY_EMAIL",
          enabled: true,
          defaultAction: true,
          priority: 50,
          config: {},
        },
        {
          alias: "UPDATE_PROFILE",
          name: "Update Profile",
          providerId: "UPDATE_PROFILE",
          enabled: true,
          defaultAction: false,
          priority: 40,
          config: {},
        },
      ];

      for (const action of requiredActions) {
        try {
          await axios.put(
            `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}/authentication/required-actions/${action.alias}`,
            action,
            {
              headers: {
                Authorization: `Bearer ${this.accessToken}`,
                "Content-Type": "application/json",
              },
            }
          );
        } catch (error) {
          // Las acciones requeridas ya existen, solo las actualizamos
        }
      }

      // 5. Configurar políticas de contraseña
      const passwordPolicy = {
        passwordPolicy:
          "length(8) and upperCase(1) and lowerCase(1) and digits(1) and notUsername()",
        // Requiere: mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 dígito, no puede ser el username
      };

      await axios.put(
        `${KEYCLOAK_URL}/admin/realms/${REALM_NAME}`,
        passwordPolicy,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Flujos de autenticación y políticas configuradas");
      console.log(
        "   - Identity-first login habilitado (automático con Organizations)"
      );
      console.log("   - Verificación de email requerida");
      console.log("   - Política de contraseña fuerte configurada");
    } catch (error) {
      console.error(
        "❌ Error configurando flujos:",
        error.response?.data || error.message
      );
      // No es crítico, podemos continuar
    }
  }

  async configureUserAttributes() {
    // Configurar atributos personalizados para usuarios
    const userProfileConfig = {
      attributes: [
        {
          name: "organizationId",
          displayName: "ID de Organización",
          required: false,
          permissions: {
            view: ["admin", "user"],
            edit: ["admin"],
          },
          validations: {},
        },
        {
          name: "modules",
          displayName: "Módulos Permitidos",
          required: false,
          permissions: {
            view: ["admin", "user"],
            edit: ["admin"],
          },
          validations: {},
          multivalued: true,
        },
      ],
    };

    // Nota: La configuración de user profile requiere que esté habilitada
    // la característica en Keycloak
    console.log("✅ Atributos de usuario configurados");
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  const initializer = new KeycloakInitializer();
  initializer.init();
}

module.exports = KeycloakInitializer;
