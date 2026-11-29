import Joi from "joi";
import { handleErrorClient } from "../handlers/responseHandlers.js";

export function validarIdAviso(req, res, next) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
    return handleErrorClient(res, 400, "El id del aviso debe ser un entero positivo");
  }
  next();
}

const idValidation = (campo) =>
  Joi.number().integer().positive().messages({
    "number.base": `El campo ${campo} debe ser un número`,
    "number.integer": `El campo ${campo} debe ser un entero`,
    "number.positive": `El campo ${campo} debe ser un número positivo`,
  });

// Validaciones para el foro de avisos
export const foroQueryValidation = Joi.object({
  pagina: Joi.number().integer().min(1).messages({
    "number.base": `El campo pagina debe ser un número`,
    "number.min": `El campo pagina debe ser 1 o mayor`,
  }),
  recintoId: idValidation("recintoId"),
  tipoObjetoId: idValidation("tipoObjetoId"),
  estado: Joi.string()
    .valid("Publicado", "Citado", "Entregado", "Rechazado", "Cerrado", "Inactivo")
    .messages({
      "any.only": `El estado debe ser uno de: Publicado, Citado, Entregado, Rechazado, Cerrado, Inactivo`,
    }),
  fechaDesde: Joi.date().iso().messages({
    "date.base": `El campo fechaDesde debe ser una fecha válida`,
    "date.format": `El campo fechaDesde debe tener formato ISO (YYYY-MM-DD)`,
  }),
  fechaHasta: Joi.date().iso().min(Joi.ref("fechaDesde")).messages({
    "date.base": `El campo fechaHasta debe ser una fecha válida`,
    "date.format": `El campo fechaHasta debe tener formato ISO (YYYY-MM-DD)`,
    "date.min": `La fecha hasta no puede ser anterior a la fecha desde`,
  }),
  orden: Joi.string().valid("reciente", "antiguo").messages({
    "any.only": `El orden debe ser "reciente" o "antiguo"`,
  }),
}).messages({
  "object.unknown": `El filtro {#label} no está permitido`,
});

export function validateForoQuery(input) {
  return foroQueryValidation.validate(input, { abortEarly: false });
}