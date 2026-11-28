import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MensajeError from "../components/MensajeError";
import fondoLogin from "../assets/fondo-login.jpg";
import LogoUbicacion from "../components/LogoUbicacion";
import { iniciarSesionService, obtenerPerfilService } from "../services/auth.services";
import { rutaInicioPorRol } from "../utils/rutaInicio";

// Campo de texto translúcido para la tarjeta de vidrio
const ESTILO_CAMPO_VIDRIO =
  "w-full rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-blue-200/70 transition focus:border-white/60 focus:bg-white/15 focus:outline-none focus:ring-4 focus:ring-white/15";

// Un solo login para alumnos, funcionarios y administradores: el correo decide a qué endpoint se envía
export default function Login() {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  // Si ya tiene una sesión abierta, va directo a su vista
  useEffect(() => {
    const revisarSesion = async () => {
      try {
        const respuesta = await obtenerPerfilService();
        navigate(rutaInicioPorRol(respuesta.data.rol), { replace: true });
      } catch {
        // Sin sesión: se queda en el login
      }
    };

    revisarSesion();
  }, [navigate]);

  const iniciarSesion = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const respuesta = await iniciarSesionService({ correo, password });
      navigate(rutaInicioPorRol(respuesta.data.rol), { replace: true });
    } catch (errorLogin) {
      setError(errorLogin);
      setEnviando(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen overflow-hidden bg-blue-950 text-white">
      {/* Fondo: imagen fija del mapa del campus, teñida con el azul de la universidad (no carga el mapa en vivo) */}
      <img src={fondoLogin} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950/90 via-blue-900/75 to-sky-800/60" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col justify-between gap-10 px-6 py-10 lg:flex-row lg:items-center lg:px-10">
        {/* Marca */}
        <section className="max-w-md">
          <p className="flex items-center gap-3 text-5xl font-extrabold tracking-tight sm:text-6xl">
            <LogoUbicacion className="h-12 w-12 text-sky-300 sm:h-14 sm:w-14" />
            UBBICA
          </p>
          <p className="mt-4 text-lg leading-relaxed text-blue-100">
            Lo que se pierde en el campus Concepción, se encuentra aquí.
          </p>
        </section>

        {/* Tarjeta de vidrio con el formulario */}
        <main className="w-full max-w-sm rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl shadow-blue-950/50 backdrop-blur-xl">
          <h1 className="text-2xl font-bold">Inicia sesión</h1>
          <p className="mt-1 text-sm text-blue-100">Con tu correo institucional de la UBB.</p>

          <form onSubmit={iniciarSesion} className="mt-8 space-y-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-blue-50">Correo institucional</span>
              <input
                type="email"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                placeholder="nombre@ubiobio.cl"
                autoComplete="username"
                autoFocus
                className={ESTILO_CAMPO_VIDRIO}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-blue-50">Contraseña</span>
              <input
                type="password"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                autoComplete="current-password"
                className={ESTILO_CAMPO_VIDRIO}
              />
            </label>

            <MensajeError error={error} />

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-blue-950 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {enviando ? "Iniciando sesión..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-8 space-y-2 border-t border-white/15 pt-6 text-sm text-blue-100">
            <p>
              ¿Eres alumno y no tienes cuenta?{" "}
              <Link to="/alumno/registro" className="font-semibold text-white underline-offset-4 hover:underline">
                Regístrate
              </Link>
            </p>
            <p>¿Primer ingreso como funcionario? Usa la contraseña de 6 dígitos que te llegó por correo.</p>
          </div>
        </main>
      </div>

      {/* Las licencias de los datos del mapa piden mostrar la atribución */}
      <p className="absolute bottom-2 right-3 text-xs text-blue-200/70">© OpenStreetMap</p>
    </div>
  );
}
