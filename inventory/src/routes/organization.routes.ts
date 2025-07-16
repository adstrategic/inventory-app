// 5. Archivo: src/routes/organization.routes.ts
import { Router } from "express";
import { keycloakAdmin } from "../utils/keycloak-admin";
import { requireOrgAdmin } from "../middleware/auth.middleware";
import { prisma } from "../server";

const router = Router();

// Crear organización
// router.post("/create", async (req, res) => {
//   try {
//     const { name, domain } = req.body;
//     const userId = req.user.sub;

//     // Crear organización en Keycloak
//     const orgId = await keycloakAdmin.createOrganization(name, domain);

//     // Añadir usuario como miembro y admin
//     await keycloakAdmin.addUserToOrganization(userId, orgId);
//     await keycloakAdmin.assignModulesToUser(userId, [
//       "org_admin",
//       "inventario",
//       "facturacion",
//       "cartera",
//     ]);

//     // Registrar en base de datos local si es necesario
//     // Por ejemplo, guardar configuración adicional

//     res.json({
//       success: true,
//       organizationId: orgId,
//       message: "Organización creada exitosamente",
//     });
//   } catch (error: any) {
//     console.error("Error creando organización:", error);
//     res.status(500).json({ error: "Error al crear organización" });
//   }
// });

// import { Router } from "express";
// import { PrismaClient } from "@prisma/client";
// import { requireAuth } from "../middleware/auth.middleware";
// import { keycloakAdmin } from "../utils/keycloak-admin";
// import crypto from "crypto";

// const router = Router();
// const prisma = new PrismaClient();

// Crear organización - Todo manejado en Express
router.post("/create", async (req, res) => {
  const transaction = await prisma.$transaction(async (tx) => {
    try {
      const { name, domain, description, address, phone } = req.body;
      const userId = req.user.sub;
      const userEmail = req.user.email;

      // Validaciones
      if (!name || name.trim().length < 3) {
        throw new Error(
          "El nombre de la organización debe tener al menos 3 caracteres"
        );
      }

      // Verificar si el usuario ya tiene organización
      if (req.organizationId) {
        throw new Error("El usuario ya pertenece a una organización");
      }

      // 1. Crear organización en Keycloak
      const orgId = await keycloakAdmin.createOrganization({
        name,
        alias: name
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, ""),
        enabled: true,
        description: description || "",
        // attributes: {
        //   address: address || "",
        //   phone: phone || "",
        // },
        domains: domain
          ? [{ name: domain, verified: false }]
          : [
              {
                name: `${name.toLowerCase().replace(/\s+/g, "-")}.local`,
                verified: false,
              },
            ],
      });

      // 2. Agregar usuario como miembro y admin
      await keycloakAdmin.addUserToOrganization(userId, orgId);

      await keycloakAdmin.addOrganizationToUserAttributes(userId, orgId);

      // 3. Asignar todos los roles al creador
      await keycloakAdmin.assignRolesToUser(userId, [
        "org_admin",
        "inventario",
        "facturacion",
        "cartera",
      ]);

      // 4. Guardar en base de datos local
      const organization = await tx.organizacion.create({
        data: {
          id: orgId,
          nombre: name,
        },
      });

      // 5. Registrar acceso a módulos en DB
      // await tx.userModuleAccess.createMany({
      //   data: [
      //     {
      //       userId,
      //       organizationId: orgId,
      //       module: "inventario",
      //       grantedBy: userId,
      //     },
      //     {
      //       userId,
      //       organizationId: orgId,
      //       module: "facturacion",
      //       grantedBy: userId,
      //     },
      //     {
      //       userId,
      //       organizationId: orgId,
      //       module: "cartera",
      //       grantedBy: userId,
      //     },
      //   ],
      // });

      // 6. Crear invitación inicial (opcional)
      // const welcomeCode = crypto.randomBytes(3).toString("hex").toUpperCase();
      // await tx.orgInvitation.create({
      //   data: {
      //     organizationId: orgId,
      //     code: welcomeCode,
      //     createdBy: userId,
      //     expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
      //   },
      // });

      res.json({
        organization,
        orgId,
        // welcomeCode,
      });
    } catch (error: any) {
      console.error("Error en transacción:", error);
      throw error;
    }
  });
});

// Unirse a organización
// router.post("/join", async (req, res) => {
//   try {
//     const { joinCode } = req.body;
//     const userId = req.user.sub;

//     // Aquí deberías validar el código de invitación
//     // y obtener el ID de la organización

//     // Por ahora, ejemplo simplificado
//     const orgId = joinCode; // En producción, esto vendría de una tabla de invitaciones

//     await keycloakAdmin.addUserToOrganization(userId, orgId);

//     res.json({
//       success: true,
//       message: "Te has unido a la organización exitosamente",
//     });
//   } catch (error) {
//     console.error("Error uniéndose a organización:", error);
//     res.status(500).json({ error: "Error al unirse a la organización" });
//   }
// });

// Asignar módulos a usuario (solo org_admin)
// router.post("/users/:userId/modules", requireOrgAdmin, async (req, res) => {
//   try {
//     const { userId } = req.params;
//     const { modules } = req.body;

//     await keycloakAdmin.assignModulesToUser(userId, modules);

//     res.json({
//       success: true,
//       message: "Módulos asignados exitosamente",
//     });
//   } catch (error) {
//     console.error("Error asignando módulos:", error);
//     res.status(500).json({ error: "Error al asignar módulos" });
//   }
// });

export default router;
