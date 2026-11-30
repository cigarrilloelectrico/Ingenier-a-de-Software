import Joi from "joi";
import { validarRut } from "./funcionario.validations.js";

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

export const perfilAlumnoBodyValidation = Joi.object({
  rut: Joi.string().trim().custom(validarRut).messages({
    "rut.formato": "El RUT debe tener el formato 12345678-9.",
    "rut.digitoVerificador": "El dígito verificador del RUT no es válido.",
  }),
  nombre: Joi.string().trim().min(2).max(60).pattern(/^[\p{L}\s'-]+$/u).messages({
    "string.min": "El nombre debe tener al menos 2 caracteres.",
    "string.max": "El nombre no puede superar los 60 caracteres.",
    "string.pattern.base": "El nombre solo puede contener letras, espacios, guiones y apóstrofes.",
  }),
  apellidos: Joi.string().trim().min(2).max(60).pattern(/^[\p{L}\s'-]+$/u).messages({
    "string.min": "Los apellidos deben tener al menos 2 caracteres.",
    "string.max": "Los apellidos no pueden superar los 60 caracteres.",
    "string.pattern.base": "Los apellidos solo pueden contener letras, espacios, guiones y apóstrofes.",
  }),
  carreraId: Joi.number().integer().positive().messages({
    "number.base": "Selecciona una carrera válida.",
    "number.integer": "Selecciona una carrera válida.",
    "number.positive": "Selecciona una carrera válida.",
  }),
}).messages({
  "object.unknown": "El formulario contiene un campo no permitido.",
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

export function validatePerfilAlumnoBody(input) {
  return perfilAlumnoBodyValidation.validate(input, { abortEarly: false });
}
