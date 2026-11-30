import api from "./api";

export async function registrarAlumnoService({ correo }) {
  return api.post("/auth/registro", { correo });
}

export async function verificarRegistroAlumnoService(datos) {
  return api.post("/auth/registro/verificar", datos);
}

// Datos del usuario de la sesión actual (incluye rol y passwordTemporal)
export async function obtenerPerfilService() {
  return api.get("/auth/me");
}

// Los alumnos entran por /auth/login; el personal de la UBB (funcionarios y administradores) por /auth/login/personal
export async function iniciarSesionService({ correo, password }) {
  const correoNormalizado = correo.trim().toLowerCase();
  const ruta = correoNormalizado.endsWith("@alumnos.ubiobio.cl")
    ? "/auth/login"
    : "/auth/login/personal";

  return api.post(ruta, { correo: correoNormalizado, password });
}

export async function cerrarSesionService() {
  return api.post("/auth/logout");
}

// Mismo servicio con otro nombre; lo usa el layout del alumno
export const logoutService = cerrarSesionService;