import {
  crearCitacionService,
  obtenerCitacionesVigentesService,
  resolverCitacionService,
} from "../services/citacion.service.js";
import { validateCrearCitacionBody, validateResolverCitacionBody } from "../validations/citacion.validations.js";
import { handleSuccess, handleErrorClient, handleErrorServer } from "../handlers/responseHandlers.js";

function responderErrorCitacion(res, error, mensajeGenerico) {
  if (error.statusCode) return handleErrorClient(res, error.statusCode, error.message);
  return handleErrorServer(res, 500, mensajeGenerico, error);
}

export async function crearCitacionController(req, res) {
  try {
    const { error, value } = validateCrearCitacionBody(req.body);
    if (error) return handleErrorClient(res, 400, "Datos inválidos", error.details);

    const citacion = await crearCitacionService(req.user, value.avisoId, value.objetoId);
    return handleSuccess(res, 201, "Citación creada exitosamente", citacion);
  } catch (error) {
    return responderErrorCitacion(res, error, "Error al crear la citación");
  }
}

export async function obtenerCitacionesVigentesController(req, res) {
  try {
    const citaciones = await obtenerCitacionesVigentesService(req.user);
    return handleSuccess(res, 200, "Citaciones vigentes obtenidas exitosamente", citaciones);
  } catch (error) {
    return responderErrorCitacion(res, error, "Error al consultar las citaciones vigentes");
  }
}

export async function resolverCitacionController(req, res) {
  try {
    const citacionId = Number(req.params.id);
    const { error, value } = validateResolverCitacionBody(req.body);
    if (error) return handleErrorClient(res, 400, "Datos inválidos", error.details);

    const verificacion = await resolverCitacionService(citacionId, req.user, value);
    return handleSuccess(res, 200, "Citación resuelta exitosamente", verificacion);
  } catch (error) {
    return responderErrorCitacion(res, error, "Error al resolver la citación");
  }
}