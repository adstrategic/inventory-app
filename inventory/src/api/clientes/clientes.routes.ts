import { Router } from "express";
import * as controller from "./clientes.controller";

const router = Router();

// GET /api/v1/clientes - Listar todos los clientes
router.get("/", controller.listClientesHandler);

export default router;
