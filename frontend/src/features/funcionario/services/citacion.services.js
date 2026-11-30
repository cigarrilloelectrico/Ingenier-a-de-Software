import api from "../../../services/api";

export async function crearCitacionService(avisoId, objetoId) {
  const res = await api.post("/citaciones", { avisoId, objetoId });
  return res;
}

export async function obtenerCitacionesVigentesService() {
  const res = await api.get("/citaciones");
  return res;
}

export async function resolverCitacionService(citacionId, datos) {
  const res = await api.patch(`/citaciones/${citacionId}/resolver`, datos);
  return res;
}