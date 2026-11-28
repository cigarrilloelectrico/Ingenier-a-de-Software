import Joi from "joi";

/**
 * @brief Esquema de validación para buscar alumnos por rut, nombre o correo.
 */
export const alumnoQueryValidation = Joi.object({
  busqueda: Joi.string().trim().max(100).allow("").messages({
    "string.base": `La búsqueda debe ser un texto`,
    "string.max": `La búsqueda no puede superar los 100 caracteres`,
  }),
}).messages({
  "object.unknown": `El filtro {#label} no está permitido`,
});

/**
 * @brief Esquema de validación para asignar un strike. El motivo lo ve el alumno sancionado.
 */
export const strikeBodyValidation = Joi.object({
  motivo: Joi.string().trim().min(20).max(500).required().messages({
    "string.base": `El motivo debe ser un texto`,
    "string.min": `El motivo debe tener al menos 20 caracteres`,
    "string.max": `El motivo no puede superar los 500 caracteres`,
    "string.empty": `El motivo no puede estar vacío`,
    "any.required": `El motivo es obligatorio`,
  }),
}).messages({
  "object.unknown": `El campo {#label} no está permitido`,
});

/**
 * @brief Esquema de validación para desbloquear la cuenta de un alumno: fundamento y confirmación explícita.
 */
export const desbloqueoBodyValidation = Joi.object({
  fundamento: Joi.string().trim().min(20).max(500).required().messages({
    "string.base": `El fundamento debe ser un texto`,
    "string.min": `El fundamento debe tener al menos 20 caracteres`,
    "string.max": `El fundamento no puede superar los 500 caracteres`,
    "string.empty": `El fundamento no puede estar vacío`,
    "any.required": `El fundamento es obligatorio`,
  }),
  confirmacion: Joi.boolean().valid(true).required().messages({
    "any.only": `Debes confirmar el desbloqueo`,
    "any.required": `Debes confirmar el desbloqueo`,
  }),
}).messages({
  "object.unknown": `El campo {#label} no está permitido`,
});

export function validateAlumnoQuery(input) {
  return alumnoQueryValidation.validate(input, { abortEarly: false });
}

export function validateStrikeBody(input) {
  return strikeBodyValidation.validate(input, { abortEarly: false });
}

export function validateDesbloqueoBody(input) {
  return desbloqueoBodyValidation.validate(input, { abortEarly: false });
}
