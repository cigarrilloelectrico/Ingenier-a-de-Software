import fs from "node:fs";
import path from "node:path";
import {
  actualizarAvisoService,
  cerrarAvisoService,
  crearAvisoService,
  obtenerAvisoEditableService,
  obtenerMisAvisosService,
  obtenerCatalogosService,
  obtenerForoService,
} from "../services/aviso.service.js";
import { validateForoQuery } from "../validations/aviso.validations.js";
import { crearAvisoSchema } from "../schemas/aviso.schema.js";
import { UPLOADS_DIR } from "../middleware/upload.middleware.js";
import {
  handleSuccess,
  handleErrorClient,
  handleErrorServer,
} from "../handlers/responseHandlers.js";

function borrarFotoSubida(file) {
  if (file) fs.rmSync(file.path, { force: true });
}

function borrarFotoAnterior(fotoUrl) {
  if (!fotoUrl) return;
  const nombre = path.basename(fotoUrl);
  fs.rmSync(path.join(UPLOADS_DIR, nombre), { force: true });
}

function responderErrorAviso(res, error, mensajeGenerico) {
  const statusCode = error?.statusCode;

  if (Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 500) {
    return handleErrorClient(res, error.statusCode, error.message);
  }

  const statusServidor =
    Number.isInteger(statusCode) && statusCode >= 500 && statusCode <= 599 ? statusCode : 500;
  return handleErrorServer(res, statusServidor, mensajeGenerico, error);
}

export async function verificarAvisoEditableController(req, res, next) {
  try {
    await obtenerAvisoEditableService(Number(req.params.id), req.user.usuarioId);
    next();
  } catch (error) {
    responderErrorAviso(res, error, "Error al verificar si el aviso puede modificarse");
  }
}

export function validarActualizacionAvisoController(req, res, next) {
  const resultado = crearAvisoSchema.safeParse(req.body);
  if (!resultado.success) {
    borrarFotoSubida(req.file);
    const detalles = resultado.error.issues.map((issue) => ({
      campo: issue.path.join(".") || "cuerpo",
      mensaje: issue.message,
    }));
    return handleErrorClient(res, 400, "Datos inválidos", detalles);
  }

  req.body = resultado.data;
  next();
}

export async function crearAvisoController(req, res) {
  try {
    const usuarioId = req.user.usuarioId;
    const archivoFoto = req.file || null;
    const nuevoAviso = await crearAvisoService(req.body, usuarioId, archivoFoto);

    return handleSuccess(res, 201, "Aviso de pérdida publicado exitosamente", nuevoAviso);
  } catch (error) {
    return responderErrorAviso(res, error, "Error al publicar el aviso de pérdida");
  }
}

export async function obtenerMisAvisosController(req, res) {
  try {
    const avisos = await obtenerMisAvisosService(req.user.usuarioId);
    return handleSuccess(res, 200, "Avisos obtenidos exitosamente", avisos);
  } catch (error) {
    return responderErrorAviso(res, error, "Error al consultar los avisos del alumno");
  }
}

export async function obtenerCatalogosController(req, res) {
  try {
    const catalogos = await obtenerCatalogosService();
    return handleSuccess(res, 200, "Catálogos obtenidos exitosamente", catalogos);
  } catch (error) {
    return handleErrorServer(res, 500, "Error al obtener los catálogos", error);
  }
}

export async function actualizarAvisoController(req, res) {
  try {
    const { aviso, fotoAnterior } = await actualizarAvisoService(
      Number(req.params.id),
      req.user.usuarioId,
      req.body,
      req.file
    );

    if (req.file && fotoAnterior) {
      try {
        borrarFotoAnterior(fotoAnterior);
      } catch (error) {
        console.error("No se pudo eliminar la foto anterior del aviso:", error);
      }
    }

    return handleSuccess(res, 200, "Aviso actualizado exitosamente", aviso);
  } catch (error) {
    borrarFotoSubida(req.file);
    return responderErrorAviso(res, error, "Error al modificar el aviso");
  }
}

export async function cerrarAvisoController(req, res) {
  try {
    const aviso = await cerrarAvisoService(Number(req.params.id), req.user.usuarioId, req.body);
    return handleSuccess(res, 200, "Aviso cerrado exitosamente", aviso);
  } catch (error) {
    return responderErrorAviso(res, error, "Error al cerrar el aviso");
  }
}

export async function obtenerForoController(req, res) {
  try {
    const { error, value } = validateForoQuery(req.query);
    if (error) return handleErrorClient(res, 400, "Filtros inválidos", error.details);

    const avisos = await obtenerForoService(value);
    return handleSuccess(res, 200, "Foro de avisos obtenido exitosamente", avisos);
  } catch (error) {
    return handleErrorServer(res, 500, "Error al consultar el foro de avisos", error);
  }
}