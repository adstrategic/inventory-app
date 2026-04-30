import type { Request, Response } from "express";
import * as service from "./locations.service.js";
import { getContext } from "../../middleware/context.middleware.js";

// --- Handlers de Países ---
export const createPaisHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const pais = await service.createPais(req.body, organizationId);
    res.status(201).json(pais);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
// handlers para update y delete de países:
export const updatePaisHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const paisId = Number(req.params.id);

    const pais = await service.updatePais(paisId, req.body, organizationId);

    res.status(200).json(pais);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// --- Handlers de Estados ---
export const createEstadoHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const estado = await service.createEstado(
      req.body,
      // parseInt(req.params.paisId),
      organizationId,
    );
    res.status(201).json(estado);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
// ... (handlers para update y delete de estados)

// --- Handlers de Ciudades ---
export const createCiudadHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const ciudad = await service.createCiudad(
      req.body,
      //  parseInt(req.params.estadoId),
      organizationId,
    );
    res.status(201).json(ciudad);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
// ... (handlers para update y delete de ciudades)

// --- Handler de Búsqueda ---
export const searchCiudadesHandler = async (req: Request, res: Response) => {
  const { q } = req.query;
  if (!q || String(q).length < 2) return res.json([]);
  try {
    const ciudades = await service.searchCiudades(
      String(q),
      (req as any).organizationId,
    );
    res.json(
      ciudades.map((c) => ({
        id: c.id,
        nombre: c.nombre,
        estado: c.estado.nombre,
        pais: c.estado.pais.nombre,
        label: `${c.nombre}, ${c.estado.nombre}, ${c.estado.pais.nombre}`,
      })),
    );
  } catch (error: any) {
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

// --- GET /paises: lista paginada + búsqueda (mismo contrato que ciudades: data + pagination; query `q` como envía el frontend) ---
export const searchPaisesHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId } = getContext(req);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const searchParam = req.query.q ?? req.query.search;
    const search =
      searchParam !== undefined && searchParam !== ""
        ? String(searchParam)
        : undefined;

    const { paises, total } = await service.listPaises({
      page,
      limit,
      search,
      organizationId,
    });

    res.status(200).json({
      data: paises.map((pais) => ({
        id: pais.id,
        nombre: pais.nombre,
        codigo: pais.codigo,
        organizacionId: pais.organizationId ?? "",
        createdAt: "",
        updatedAt: "",
      })),
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Error buscando países:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// --- Handler de Búsqueda de Estados ---
export const searchEstadosHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { q } = req.query;
    const query = q ? String(q) : "";

    const estados = await service.searchEstados(query, organizationId);

    res.json(
      estados.map((estado) => ({
        id: estado.id,
        nombre: estado.nombre,
        pais: estado.pais,
        label: `${estado.nombre}, ${estado.pais.nombre}`,
      })),
    );
  } catch (error) {
    console.error("Error buscando estados:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// --- Handler de Listado de Ciudades con Relaciones ---
export const listCiudadesConRelacionesHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const { page = 1, limit = 10, search } = req.query;

    const { ciudades, total } = await service.listCiudadesConRelaciones({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      organizationId,
    });

    res.status(200).json({
      data: ciudades.map((ciudad) => ({
        id: ciudad.id,
        nombre: ciudad.nombre,
        estado: {
          id: ciudad.estado.id,
          nombre: ciudad.estado.nombre,
          pais: {
            id: ciudad.estado.pais.id,
            nombre: ciudad.estado.pais.nombre,
          },
        },
        fromOrganization: ciudad.organizationId ? true : false,
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalItems: total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    console.error("Error listando ciudades con relaciones:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};
