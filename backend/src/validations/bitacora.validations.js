import Joi from "joi";

/**
 * @brief Esquema de validación para los filtros del listado de la bitácora.
 *        La bitácora es de solo lectura: no hay esquemas para crear ni editar.
 */
export const bitacoraQueryValidation = Joi.object({
  pagina: Joi.number().integer().min(1).messages({
    "number.base": `El campo pagina debe ser un número`,
    "number.min": `El campo pagina debe ser 1 o mayor`,
  }),
  tipoAccion: Joi.string()
    .valid(
      "CrearRecinto",
      "EditarRecinto",
      "DesactivarRecinto",
      "ReactivarRecinto",
      "CrearFuncionario",
      "CambiarRecinto",
      "DesactivarFuncionario",
      "ReactivarFuncionario",
      "CorregirDatosAlumno",
      "DesbloquearAlumno",
      "CambiarCatalogo"
    )
    .messages({
      "any.only": `El tipo de acción no es válido`,
    }),
  tablaAfectada: Joi.string().valid("Recinto", "Usuario", "Carrera", "TipoObjeto").messages({
    "any.only": `La tabla afectada debe ser una de: Recinto, Usuario, Carrera, TipoObjeto`,
  }),
}).messages({
  "object.unknown": `El filtro {#label} no está permitido`,
});

export function validateBitacoraQuery(input) {
  return bitacoraQueryValidation.validate(input, { abortEarly: false });
}
