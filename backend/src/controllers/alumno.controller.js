import { visualizarAlumnosService, obtenerAlumnoService, asignarStrikeService, desbloquearAlumnoService } from "../services/alumno.service.js";
import { handleSuccess, handleErrorClient, handleErrorServer } from "../handlers/responseHandlers.js";
import { validateAlumnoQuery, validateStrikeBody, validateDesbloqueoBody } from "../validations/alumno.validations.js";

export async function visualizarAlumnosController(req, res) {
  try {
    const { error, value } = validateAlumnoQuery(req.query);
    if (error) return handleErrorClient(res, 400, "Filtros inválidos", error.details);

    const alumnos = await visualizarAlumnosService(value);
    handleSuccess(res, 200, "Alumnos obtenidos", alumnos);
  } catch (error) {
    handleErrorServer(res, 500, error.message);
  }
}

export async function obtenerAlumnoController(req, res) {
  try {
    const id = Number(req.params.id);

    const alumno = await obtenerAlumnoService(id);
    handleSuccess(res, 200, "Alumno obtenido", alumno);
  } catch (error) {
    handleErrorServer(res, 500, error.message);
  }
}

export async function asignarStrikeController(req, res) {
  try {
    const id = Number(req.params.id);

    const { error, value } = validateStrikeBody(req.body);
    if (error) return handleErrorClient(res, 400, "Datos inválidos", error.details);

    // El funcionario y su recinto vienen de la sesión: el strike queda a su nombre
    const resultado = await asignarStrikeService(id, req.user, value.motivo);
    handleSuccess(res, 201, "Strike asignado", resultado);
  } catch (error) {
    handleErrorServer(res, 500, error.message);
  }
}

export async function desbloquearAlumnoController(req, res) {
  try {
    const id = Number(req.params.id);

    const { error, value } = validateDesbloqueoBody(req.body);
    if (error) return handleErrorClient(res, 400, "Datos inválidos", error.details);

    const alumno = await desbloquearAlumnoService(id, req.user.usuarioId, value.fundamento);
    handleSuccess(res, 200, "Cuenta desbloqueada", alumno);
  } catch (error) {
    handleErrorServer(res, 500, error.message);
  }
}
