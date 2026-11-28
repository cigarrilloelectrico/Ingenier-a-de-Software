import api from "../../../services/api";

// Para el administrador, sin filtro "estado" el backend devuelve activos e inactivos
export async function obtenerRecintosAdminService(filtros) {
  const respuesta = await api.get(`/recintos`, { params: filtros });
  return respuesta;
}

export async function crearRecintoService(datos) {
  const respuesta = await api.post(`/recintos`, datos);
  return respuesta;
}

export async function actualizarRecintoService(id, datos) {
  const respuesta = await api.patch(`/recintos/${id}`, datos);
  return respuesta;
}

export async function desactivarRecintoService(id) {
  const respuesta = await api.patch(`/recintos/${id}/desactivar`);
  return respuesta;
}

export async function reactivarRecintoService(id) {
  const respuesta = await api.patch(`/recintos/${id}/reactivar`);
  return respuesta;
}
