import { useState } from "react";
import { Link } from "react-router-dom";
import MensajeError from "../../../components/MensajeError";
import {
  registrarAlumnoService,
  verificarRegistroAlumnoService,
} from "../../../services/auth.services";

const ESTILO_CAMPO = "rounded-lg border border-slate-300 px-3 py-2";

export default function RegistroAlumno() {
  const [paso, setPaso] = useState("correo");
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviarCodigo(evento) {
    if (evento) evento.preventDefault();
    setMensaje("");
    setError(null);
    setEnviando(true);

    try {
      const respuesta = await registrarAlumnoService({ correo });
      setCorreo(correo.trim().toLowerCase());
      setCodigo("");
      setPaso("verificacion");
      setMensaje(respuesta.message);
    } catch (errorRegistro) {
      setError(errorRegistro);
    } finally {
      setEnviando(false);
    }
  }

  async function verificarCuenta(evento) {
    evento.preventDefault();
    setMensaje("");
    setError(null);
    setEnviando(true);

    try {
      const respuesta = await verificarRegistroAlumnoService({
        correo,
        codigo,
        passwordNueva,
        confirmarPassword,
      });
      setMensaje(respuesta.message);
      setPaso("completado");
    } catch (errorVerificacion) {
      setError(errorVerificacion);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="mx-auto mt-16 max-w-md rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Registro de alumno</h1>
      {paso === "correo" && (
        <>
          <p className="mt-2 text-sm text-slate-600">
            Ingresa tu correo institucional y te enviaremos un código.
          </p>
          <form className="mt-6 space-y-4" onSubmit={enviarCodigo}>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Correo institucional
              <input
                className={ESTILO_CAMPO}
                type="email"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                placeholder="nombre@alumnos.ubiobio.cl"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>

            <MensajeError error={error} />

            <button
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              type="submit"
              disabled={enviando}
            >
              {enviando ? "Enviando..." : "Enviar código"}
            </button>
          </form>
        </>
      )}

      {paso === "verificacion" && (
        <>
          <p className="mt-2 text-sm text-slate-600">
            Ingresa el código enviado a {correo} y elige una contraseña para tu cuenta.
          </p>
          {mensaje && (
            <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {mensaje}
            </p>
          )}

          <form className="mt-6 space-y-4" onSubmit={verificarCuenta}>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Código de verificación
              <input
                className={ESTILO_CAMPO}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={codigo}
                onChange={(evento) =>
                  setCodigo(evento.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="123456"
                maxLength={6}
                required
              />
            </label>

            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Contraseña
              <input
                className={ESTILO_CAMPO}
                type="password"
                value={passwordNueva}
                onChange={(evento) => setPasswordNueva(evento.target.value)}
                autoComplete="new-password"
                maxLength={128}
                required
              />
            </label>
            <p className="text-xs text-slate-500">
              Al menos 12 caracteres, comienza con mayúscula y contiene un símbolo.
            </p>

            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Repite la contraseña
              <input
                className={ESTILO_CAMPO}
                type="password"
                value={confirmarPassword}
                onChange={(evento) => setConfirmarPassword(evento.target.value)}
                autoComplete="new-password"
                maxLength={128}
                required
              />
            </label>

            <MensajeError error={error} />

            <button
              className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              type="submit"
              disabled={enviando || codigo.length !== 6 || passwordNueva !== confirmarPassword}
            >
              {enviando ? "Creando cuenta..." : "Verificar y crear cuenta"}
            </button>
          </form>

          <button
            className="mt-4 w-full text-sm font-medium text-blue-700 underline-offset-4 hover:underline disabled:opacity-50"
            type="button"
            onClick={() => enviarCodigo()}
            disabled={enviando}
          >
            Reenviar código
          </button>
          <button
            className="mt-2 w-full text-sm text-slate-600 underline-offset-4 hover:underline"
            type="button"
            onClick={() => {
              setPaso("correo");
              setMensaje("");
              setError(null);
            }}
            disabled={enviando}
          >
            Cambiar correo
          </button>
        </>
      )}

      {paso === "completado" && (
        <div className="mt-4 space-y-4">
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {mensaje}
          </p>
          <Link
            className="block w-full rounded-lg bg-blue-600 px-4 py-2 text-center font-medium text-white hover:bg-blue-700"
            to="/login"
          >
            Ir a iniciar sesión
          </Link>
        </div>
      )}

      {paso !== "completado" && (
        <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="font-medium text-blue-700 underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </p>
      )}
    </main>
  );
}
