import api from "../../../services/api";

export async function obtenerCoincidenciasService(objetoId) {
  const res = await api.get(`/match/${objetoId}`);
  return res;
}

export async function obtenerCoincidenciasDesdeAvisoService(avisoId) {
  const res = await api.get(`/match/aviso/${avisoId}`);
  return res;
}