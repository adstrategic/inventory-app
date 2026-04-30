import { Router } from "express";
import * as controller from "./locations.controller.js";
import { validate } from "../../middleware/validate.js";
import * as schemas from "./locations.validator.js";

const router: Router = Router();

// --- Rutas de Búsqueda ---
router.get("/ciudades/search", controller.searchCiudadesHandler);
router.get("/estados", controller.searchEstadosHandler);
router.get("/paises", controller.searchPaisesHandler);

// --- Rutas de Países ---
router.post(
  "/paises",
  validate({ body: schemas.paisSchema }),
  controller.createPaisHandler,
);

// --- Rutas de Estados (anidadas bajo país) ---
router.post(
  "/estados",
  // "/paises/:paisId/estados",
  validate({ body: schemas.estadoSchema }),
  controller.createEstadoHandler,
);

// --- Rutas de Ciudades (anidadas bajo estado) ---

// --- Rutas de Listado ---
router.get(
  "/ciudades",
  validate({ query: schemas.listCiudadesConRelacionesSchema }),
  controller.listCiudadesConRelacionesHandler,
);

router.post(
  "/ciudades",
  // "/estados/:estadoId/ciudades",
  validate({ body: schemas.ciudadSchema }),
  controller.createCiudadHandler,
);

// NOTA: Los endpoints de PUT y DELETE usan IDs directos para simplicidad.
// router.put('/paises/:id', ...);
// router.put('/estados/:id', ...);
// router.put('/ciudades/:id', ...);

export default router;
