import { z } from "zod";

const optInt = z.number().int().nullish().transform((v) => v ?? null);
const optText = (max: number) =>
  z.string().trim().max(max).nullish().transform((v) => v || null);

export const libroSchema = z.object({
  titulo: z.string().trim().min(1, "Obligatorio").max(200),
  anio: z.number().int().min(1000).max(2100).nullish().transform((v) => v ?? null),
  isbn: optText(30),
  paginas: z.number().int().positive().nullish().transform((v) => v ?? null),
  id_categoria: optInt,
  id_editorial: optInt,
  autores: z.array(z.number().int()).default([]),
});

export const solicitudSchema = z.object({
  id_libro: z.number().int().positive(),
  nota: optText(300),
});

export const solicitudAccionSchema = z.object({
  accion: z.enum(["aprobar", "rechazar", "cancelar"]),
  nota: optText(300),
});

export const prestamoSchema = z.object({
  id_estudiante: z.number().int().positive(),
  id_libro: z.number().int().positive(),
});

export const usuarioSchema = z.object({
  role: z.enum(["admin", "bibliotecario", "lector"]).optional(),
  active: z.boolean().optional(),
});

export const catalogoSchema = z.object({
  nombre: z.string().trim().min(1).max(150),
  pais: optText(60),
});
