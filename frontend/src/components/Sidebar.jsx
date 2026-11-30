import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ArrowRightStartOnRectangleIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import LogoUbicacion from "./LogoUbicacion";
import Avatar from "./Avatar";

const ESTILO_ENLACE =
  "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60";
// El enlace activo lleva una barra celeste a la izquierda, el mismo celeste del logo
const ESTILO_ACTIVO =
  "bg-white/10 text-white before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-sky-300";
const ESTILO_INACTIVO = "text-blue-100/80 hover:bg-white/5 hover:text-white";


// Barra lateral compartida: cada vista (funcionario, alumno, admin) le pasa su rol y sus enlaces.
// Si recibe onCerrarSesion, muestra abajo quién está conectado y el botón para salir.
// En el celular la barra se esconde: arriba queda una franja con el botón ☰ que la abre como panel
export default function Sidebar({ rol, enlaces, usuario, onCerrarSesion }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      {/* Franja superior, solo en el celular */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-blue-950 px-4 py-3 text-white md:hidden">
        <div className="flex items-center gap-2">
          <LogoUbicacion className="h-6 w-6 text-sky-300" />
          <p className="text-lg font-extrabold tracking-tight">UBBICA</p>
        </div>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          aria-label="Abrir menú"
          className="rounded-lg p-2 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60"
        >
          <Bars3Icon className="h-6 w-6" />
        </button>
      </header>

      {/* Fondo oscuro detrás del panel abierto; al tocarlo se cierra */}
      {abierto && <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setAbierto(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col bg-gradient-to-b from-blue-950 to-blue-900 text-white transition-transform md:sticky md:top-0 md:translate-x-0 ${
          abierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setAbierto(false)}
          aria-label="Cerrar menú"
          className="absolute right-3 top-3 rounded-lg p-2 text-blue-100/80 hover:bg-white/10 hover:text-white md:hidden"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>

        {/* Marca */}
        <div className="flex items-center gap-3 px-6 pb-6 pt-7">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <LogoUbicacion className="h-6 w-6 text-sky-300" />
          </span>
          <div>
            <p className="text-lg font-extrabold leading-tight tracking-tight">UBBICA</p>
            <p className="text-xs text-blue-200/80">Objetos perdidos UBB</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3">
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              onClick={() => setAbierto(false)}
              className={({ isActive }) => `${ESTILO_ENLACE} ${isActive ? ESTILO_ACTIVO : ESTILO_INACTIVO}`}
            >
              {enlace.icono}
              {enlace.texto}
            </NavLink>
          ))}
        </nav>

        {/* Quién está conectado */}
        {onCerrarSesion && (
          <div className="m-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
            <div className="flex items-center gap-3">
              {usuario && <Avatar persona={usuario} colores="bg-sky-300 text-blue-950" />}
              <div className="min-w-0 flex-1">
                {usuario && (
                  <p className="truncate text-sm font-semibold">
                    {usuario.nombre ? `${usuario.nombre} ${usuario.apellidos}` : usuario.correo}
                  </p>
                )}
                <p className="text-xs text-blue-200/80">{rol}</p>
              </div>
              <button
                type="button"
                onClick={onCerrarSesion}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="rounded-lg p-2 text-blue-100/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60"
              >
                <ArrowRightStartOnRectangleIcon className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
