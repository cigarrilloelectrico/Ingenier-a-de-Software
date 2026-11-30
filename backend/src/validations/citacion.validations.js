import Joi from "joi";

export const crearCitacionBodyValidation = Joi.object({
  avisoId: Joi.number().integer().positive().required().messages({
    "number.base": `El campo avisoId debe ser un número`,
    "any.required": `Debes indicar el aviso`,
  }),
  objetoId: Joi.number().integer().positive().required().messages({
    "number.base": `El campo objetoId debe ser un número`,
    "any.required": `Debes indicar el objeto`,
  }),
}).messages({
  "object.unknown": `El campo {#label} no está permitido`,
});

export function validateCrearCitacionBody(input) {
  return crearCitacionBodyValidation.validate(input, { abortEarly: false });
}

export const resolverCitacionBodyValidation = Joi.object({
  resultado: Joi.string().valid("entregado", "no_acreditado", "no_corresponde").required().messages({
    "any.only": `El resultado debe ser "entregado", "no_acreditado" o "no_corresponde"`,
    "any.required": `Debes indicar el resultado de la verificación`,
  }),
  antecedentes: Joi.string().trim().min(1).max(1000).required().messages({
    "string.empty": `Debes registrar qué se preguntó o constató en persona`,
    "string.max": `Los antecedentes no pueden superar los 1000 caracteres`,
    "any.required": `Debes registrar qué se preguntó o constató en persona`,
  }),
  motivoStrike: Joi.string().trim().min(20).max(500).when("resultado", {
    is: "no_acreditado",
    then: Joi.required(),
    otherwise: Joi.forbidden(),
  }).messages({
    "string.min": `El motivo del strike debe tener al menos 20 caracteres`,
    "string.max": `El motivo del strike no puede superar los 500 caracteres`,
    "any.required": `Debes indicar el motivo del strike`,
    "any.unknown": `El motivo del strike solo aplica cuando el resultado es "no_acreditado"`,
  }),
}).messages({
  "object.unknown": `El campo {#label} no está permitido`,
});

export function validateResolverCitacionBody(input) {
  return resolverCitacionBodyValidation.validate(input, { abortEarly: false });
}