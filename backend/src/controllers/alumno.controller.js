import { visualizarAlumnosService, obtenerAlumnoService, asignarStrikeService, desbloquearAlumnoService } from "../services/alumno.service.js";
import { handleSuccess, handleErrorClient, handleErrorServer } from "../handlers/responseHandlers.js";
import { validateAlumnoQuery, validateStrikeBody, validateDesbloqueoBody } from "../validations/alumno.validations.js";

function responderErrorAlumno(res, error, mensajeGenerico) {
  const statusCode = error?.statusCode;

  if (Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 500) {
    return handleErrorClient(res, statusCode, error.message);
  }

  const statusServidor =
    Number.isInteger(statusCode) && statusCode >= 500 && statusCode <= 599 ? statusCode : 500;
  return handleErrorServer(res, statusServidor, mensajeGenerico, error);
}

function obtenerIdAlumno(req, res) {
  const parametro = req.params.id;
  const id = Number(parametro);

  if (!/^\d+$/.test(parametro) || !Number.isSafeInteger(id) || id <= 0) {
    handleErrorClient(res, 400, "El id del alumno debe ser un entero positivo");
    return null;
  }

  return id;
}

export async function visualizarAlumnosController(req, res) {
  try {
    const { error, value } = validateAlumnoQuery(req.query);
    if (error) return handleErrorClient(res, 400, "Filtros inválidos", error.details);

    const alumnos = await visualizarAlumnosService(value);
    return handleSuccess(res, 200, "Alumnos obtenidos", alumnos);
  } catch (error) {
    return responderErrorAlumno(res, error, "Error al obtener los alumnos");
  }
}

export async function obtenerAlumnoController(req, res) {
  try {
    const id = obtenerIdAlumno(req, res);
    if (id === null) return;

    const alumno = await obtenerAlumnoService(id);
    return handleSuccess(res, 200, "Alumno obtenido", alumno);
  } catch (error) {
    return responderErrorAlumno(res, error, "Error al obtener el alumno");
  }
}

export async function asignarStrikeController(req, res) {
  try {
    const id = obtenerIdAlumno(req, res);
    if (id === null) return;

    const { error, value } = validateStrikeBody(req.body);
    if (error) return handleErrorClient(res, 400, "Datos inválidos", error.details);

    // El funcionario y su recinto vienen de la sesión: el strike queda a su nombre
    const resultado = await asignarStrikeService(id, req.user, value.motivo);
    return handleSuccess(res, 201, "Strike asignado", resultado);
  } catch (error) {
    return responderErrorAlumno(res, error, "Error al asignar el strike");
  }
}

export async function desbloquearAlumnoController(req, res) {
  try {
    const id = obtenerIdAlumno(req, res);
    if (id === null) return;

    const { error, value } = validateDesbloqueoBody(req.body);
    if (error) return handleErrorClient(res, 400, "Datos inválidos", error.details);

    const alumno = await desbloquearAlumnoService(id, req.user.usuarioId, value.fundamento);
    return handleSuccess(res, 200, "Cuenta desbloqueada", alumno);
  } catch (error) {
    return responderErrorAlumno(res, error, "Error al desbloquear al alumno");
  }
}
