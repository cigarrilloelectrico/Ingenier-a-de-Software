import fs from "node:fs";
import path from "node:path";
import {
  visualizarAlumnosService,
  obtenerAlumnoService,
  asignarStrikeService,
  desbloquearAlumnoService,
  actualizarPerfilAlumnoService,
} from "../services/alumno.service.js";
import { handleSuccess, handleErrorClient, handleErrorServer } from "../handlers/responseHandlers.js";
import { validateAlumnoQuery, validateStrikeBody, validateDesbloqueoBody, validatePerfilAlumnoBody } from "../validations/alumno.validations.js";
import { UPLOADS_DIR } from "../middleware/upload.middleware.js";
import { obtenerDimensionesArchivoImagen } from "../utils/imageDimensions.js";

function eliminarFotoSubida(archivo) {
  if (archivo?.filename) fs.rmSync(path.join(UPLOADS_DIR, archivo.filename), { force: true });
}

function eliminarFotoAnterior(fotoUrl) {
  const nombre = path.basename(fotoUrl || "");
  if (!nombre) return;

  try {
    fs.rmSync(path.join(UPLOADS_DIR, nombre), { force: true });
  } catch (error) {
    console.error("No se pudo eliminar la fotografía anterior del perfil:", error);
  }
}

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

export async function actualizarPerfilAlumnoController(req, res) {
  const { error, value } = validatePerfilAlumnoBody(req.body);
  if (error) {
    eliminarFotoSubida(req.file);
    return handleErrorClient(res, 400, "Datos del perfil inválidos", error.details);
  }

  if (req.file) {
    try {
      const { ancho, alto } = await obtenerDimensionesArchivoImagen(req.file.path);
      if (ancho < 300 || alto < 300) {
        eliminarFotoSubida(req.file);
        return handleErrorClient(res, 400, "La fotografía debe medir al menos 300 × 300 píxeles.");
      }
    } catch (errorImagen) {
      eliminarFotoSubida(req.file);
      return handleErrorClient(res, 400, errorImagen.message);
    }
  }

  try {
    const { alumno, fotoAnterior } = await actualizarPerfilAlumnoService(req.user.usuarioId, value, req.file);
    if (req.file && fotoAnterior) eliminarFotoAnterior(fotoAnterior);
    return handleSuccess(res, 200, "Perfil actualizado", alumno);
  } catch (errorService) {
    eliminarFotoSubida(req.file);
    return responderErrorAlumno(res, errorService, "Error al actualizar el perfil del alumno");
  }
}
