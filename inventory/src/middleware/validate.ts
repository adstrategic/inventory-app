import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";

/**
 * Middleware de validación que utiliza un esquema de Zod.
 * @param schema - Un objeto que contiene esquemas de Zod para 'body', 'query', o 'params'.
 * @returns Una función de middleware para Express.
 */
export const validate =
  (schema: {
    body?: AnyZodObject;
    query?: AnyZodObject;
    params?: AnyZodObject;
  }) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }
      if (schema.query) {
        const parsedQuery = await schema.query.parseAsync(req.query);
        // req.query = parsedQuery; // Esto causa el error
        (req as any).validatedQuery = parsedQuery;
      }
      if (schema.params) {
        req.params = await schema.params.parseAsync(req.params);
      }
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Formatea los errores de Zod para una respuesta clara.
        // const errorDetails = error.errors.map((e) => ({
        //   path: e.path.join("."),
        //   message: e.message,
        // }));
        // console.log(errorDetails);
        console.log(error);
        return res.status(400).json({
          message: "Error de validación de datos",
          details: error.errors,
        });
      }
      // Pasa a un manejador de errores genérico si no es un error de Zod.
      return next(error);
    }
  };
