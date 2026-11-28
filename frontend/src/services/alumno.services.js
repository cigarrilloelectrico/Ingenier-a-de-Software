import api from "./api";

// Listado y ficha: los usan el funcionario y el administrador
export async function obtenerAlumnosService(filtros) {
  const respuesta = await api.get(`/alumnos`, { params: filtros });
  return respuesta;
}

export async function obtenerAlumnoService(id) {
  const respuesta = await api.get(`/alumnos/${id}`);
  return respuesta;
}

// Solo el funcionario asigna strikes
export async function asignarStrikeService(id, motivo) {
  const respuesta = await api.post(`/alumnos/${id}/strikes`, { motivo });
  return respuesta;
}

// Solo el administrador desbloquea
export async function desbloquearAlumnoService(id, fundamento) {
  const respuesta = await api.patch(`/alumnos/${id}/desbloquear`, { fundamento, confirmacion: true });
  return respuesta;
}
