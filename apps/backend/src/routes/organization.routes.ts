// // 5. Archivo: src/routes/organization.routes.ts
// import { Router } from "express";
// import {
//   requireOrganization,
//   requireOrgAdmin,,
// } from "../middleware/auth.middleware.js";
// import { extractContext } from "../middleware/context.middleware.js";
// import { prisma } from "../core/db.js";
// // import * as invitationController from "../api/organization-invitations/organization-invitations.controller.js";
// // import * as invitationValidator from "../api/organization-invitations/organization-invitations.validator.js";
// import { processRequest } from "zod-express-middleware";
// import asyncHandler from "../middleware/async-handler.js";

// const router: Router = Router();

// // Crear organización - Todo manejado en Express
// // Nota: keycloak.protect() se aplica en server.ts para todas las rutas de /api/organizations
// router.post("/create", keycloak.protect(), async (req, res) => {
//   try {
//     const transaction = await prisma.$transaction(async (tx) => {
//       const { name, domain, description, address, phone } = req.body;
//       const userId = req.user.sub;
//       const userEmail = req.user.email;

//       // Validaciones
//       if (!name || name.trim().length < 3) {
//         throw new Error(
//           "El nombre de la organización debe tener al menos 3 caracteres",
//         );
//       }

//       // Verificar si el usuario ya tiene organización
//       if (req.organizationId) {
//         throw new Error("El usuario ya pertenece a una organización");
//       }

//       // 1. Crear organización en Keycloak
//       const orgId = await keycloakAdmin.createOrganization({
//         name,
//         alias: name
//           .toLowerCase()
//           .replace(/\s+/g, "-")
//           .replace(/[^a-z0-9-]/g, ""),
//         enabled: true,
//         description: description || "",
//         // attributes: {
//         //   address: address || "",
//         //   phone: phone || "",
//         // },
//         domains: domain
//           ? [{ name: domain, verified: false }]
//           : [
//               {
//                 name: `${name.toLowerCase().replace(/\s+/g, "-")}.local`,
//                 verified: false,
//               },
//             ],
//       });

//       // 2. Agregar usuario como miembro y admin
//       await keycloakAdmin.addUserToOrganization(userId, orgId);

//       await keycloakAdmin.addOrganizationToUserAttributes(userId, orgId);

//       // 3. Asignar rol de admin al creador
//       await keycloakAdmin.assignRolesToUser(userId, ["admin"]);

//       // 4. Guardar en base de datos local
//       const organization = await tx.organizacion.create({
//         data: {
//           id: orgId,
//           nombre: name,
//         },
//       });

//       // 5. Registrar acceso a módulos en DB
//       // await tx.userModuleAccess.createMany({
//       //   data: [
//       //     {
//       //       userId,
//       //       organizationId: orgId,
//       //       module: "inventario",
//       //       grantedBy: userId,
//       //     },
//       //     {
//       //       userId,
//       //       organizationId: orgId,
//       //       module: "facturacion",
//       //       grantedBy: userId,
//       //     },
//       //     {
//       //       userId,
//       //       organizationId: orgId,
//       //       module: "cartera",
//       //       grantedBy: userId,
//       //     },
//       //   ],
//       // });

//       // 6. Crear invitación inicial (opcional)
//       // const welcomeCode = crypto.randomBytes(3).toString("hex").toUpperCase();
//       // await tx.orgInvitation.create({
//       //   data: {
//       //     organizationId: orgId,
//       //     code: welcomeCode,
//       //     createdBy: userId,
//       //     expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
//       //   },
//       // });

//       return {
//         organization,
//         orgId,
//         // welcomeCode,
//       };
//     });

//     res.json(transaction);
//   } catch (error: any) {
//     console.error("Error creando organización:", error);
//     res.status(500).json({
//       error: "Error al crear la organización",
//       message: error.message,
//     });
//   }
// });

// // ===============================================
// // RUTAS DE INVITACIONES
// // ===============================================

// // POST /api/organizations/invitations - Crear invitación (solo admin)
// router.post(
//   "/invitations",
//   keycloak.protect(),
//   requireOrganization,
//   extractContext,
//   keycloak.enforcer(["user:invite"]),
//   processRequest({
//     body: invitationValidator.createInvitationSchema,
//   }),
//   asyncHandler(invitationController.createInvitationHandler),
// );

// // GET /api/organizations/invitations - Listar invitaciones (solo admin)
// router.get(
//   "/invitations",
//   requireOrganization as any,
//   extractContext as any,
//   keycloak.protect() as any,
//   keycloak.enforcer(["user:invite"]) as any,
//   processRequest({
//     query: invitationValidator.listInvitationsSchema,
//   }),
//   asyncHandler(invitationController.listInvitationsHandler),
// );

// // GET /api/organizations/members - Listar miembros de la organización (solo admin)
// router.get(
//   "/members",
//   keycloak.protect(),
//   requireOrganization,
//   extractContext,
//   keycloak.enforcer(["user:invite"]),
//   asyncHandler(invitationController.listOrganizationMembersHandler),
// );

// // DELETE /api/organizations/members/:userId - Eliminar usuario de la organización (solo admin)
// router.delete(
//   "/members/:userId",
//   keycloak.protect(),
//   requireOrganization,
//   extractContext,
//   requireOrgAdmin,
//   processRequest({
//     params: invitationValidator.deleteUserSchema,
//   }),
//   asyncHandler(invitationController.deleteUserHandler),
// );

// export default router;
