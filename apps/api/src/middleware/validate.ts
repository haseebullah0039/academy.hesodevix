import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny, z } from "zod";
import { badRequest } from "../lib/errors";

export const parse = <T extends ZodTypeAny>(schema: T, data: unknown): z.infer<T> => {
  const r = schema.safeParse(data);
  if (!r.success) throw badRequest("Validation failed", r.error.flatten().fieldErrors);
  return r.data;
};
export const body = <T extends ZodTypeAny>(req: Request, schema: T): z.infer<T> => parse(schema, req.body);
export const query = <T extends ZodTypeAny>(req: Request, schema: T): z.infer<T> => parse(schema, req.query);
export const idParam = (req: Request, name = "id") => {
  const v = req.params[name];
  if (typeof v !== "string" || !/^[a-z0-9]{10,40}$/i.test(v)) throw badRequest("Invalid id");
  return v;
};
export type Mw = (req: Request, res: Response, next: NextFunction) => void;
