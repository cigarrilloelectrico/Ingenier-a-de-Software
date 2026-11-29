import api from "../../../services/api";
import { urlArchivoSubido } from "../../../services/media.services";

export async function obtenerForoService(filtros) {
  const res = await api.get("/avisos", { params: filtros });
  return res;
}

export function urlFotoAviso(nombreFoto) {
  return urlArchivoSubido(nombreFoto);
}

// GET /avisos/catalogos: recintos y tipos de objeto activos para los selectores del formulario
export async function obtenerCatalogosAvisoService() {
  const res = await api.get("/avisos/catalogos");
  return res;
}

// POST /avisos: publica el aviso de pérdida. Va como multipart/form-data porque admite una foto opcional.
export async function crearAvisoService(formData) {
  const res = await api.post("/avisos", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res;
}