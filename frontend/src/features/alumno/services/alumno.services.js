import api from "../../../services/api";

export async function actualizarPerfilAlumnoService(formData) {
  return api.patch("/alumnos/me/perfil", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}
