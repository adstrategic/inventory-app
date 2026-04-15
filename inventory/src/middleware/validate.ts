import type { Request, Response, NextFunction } from "express";
import z, { type ZodTypeAny } from "zod";

type Schema = {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
};

export function validate<S extends Schema>(schema: S) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.body) req.body = schema.body.parse(req.body);
      if (schema.params) req.params = schema.params.parse(req.params);
      if (schema.query) req.query = schema.query.parse(req.query);
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: "Error de validación de datos",
          details: err.errors,
        });
      }
      next(err);
    }
  };
}
