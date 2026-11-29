import api from "../../../services/api";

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

export async function obtenerMisAvisosService() {
  const res = await api.get("/avisos/mis-avisos");
  return res;
}

export async function actualizarAvisoService(avisoId, formData) {
  const res = await api.patch(`/avisos/${avisoId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res;
}

export async function cerrarAvisoService(avisoId, datos) {
  const res = await api.patch(`/avisos/${avisoId}/cerrar`, datos);
  return res;
}