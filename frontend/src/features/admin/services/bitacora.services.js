import api from "../../../services/api";

export async function obtenerBitacoraService(filtros) {
  const respuesta = await api.get(`/bitacora`, { params: filtros });
  return respuesta;
}
