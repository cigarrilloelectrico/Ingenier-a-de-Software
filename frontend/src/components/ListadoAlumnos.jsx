import { useState } from "react";
import TablaAlumnos from "./TablaAlumnos";
import FichaAlumno from "./FichaAlumno";
import { coincideBusqueda } from "../utils/busqueda";
import Toast from "./Toast";

// Pantalla de alumnos compartida por el funcionario y el administrador: búsqueda, tabla y ficha.
// Cada rol le pasa su acción ("accion") y el resultado de la última acción ("aviso")
export default function ListadoAlumnos({ descripcion, alumnos, loading, error, accion, aviso, onCerrarAviso }) {
  const [busqueda, setBusqueda] = useState("");
  // Alumno cuya ficha está abierta
  const [alumnoFicha, setAlumnoFicha] = useState(null);

  // Se busca por nombre, rut, correo o carrera mientras se escribe
  const alumnosVisibles = alumnos.filter((alumno) =>
    coincideBusqueda([alumno.nombre, alumno.apellidos, alumno.rut, alumno.correo, alumno.carrera?.nombre], busqueda)
  );

  let textoCantidad = `${alumnosVisibles.length} alumnos`;
  if (alumnosVisibles.length === 1) textoCantidad = "1 alumno";

  return (
    <div>
      {/* Encabezado */}
      <header className="border-b border-slate-200 bg-white">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Alumnos</h1>
          <p className="text-sm text-slate-500">{descripcion}</p>
        </div>
      </header>

      <main className="space-y-6 px-6 py-6">
        {/* Resultado de la última acción, como notificación arriba a la derecha */}
        <Toast aviso={aviso} onCerrar={onCerrarAviso} />

        {/* Búsqueda */}
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar por nombre, rut, correo o carrera"
          aria-label="Buscar alumno"
          className="w-full max-w-md rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
        />

        {/* Error del backend (ej: sesión expirada) */}
        {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        {/* Cargando */}
        {loading && <p className="p-8 text-center text-slate-500">Cargando alumnos...</p>}

        {/* Sin resultados */}
        {!loading && !error && alumnosVisibles.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm ring-1 ring-slate-200">
            {busqueda.trim() ? "Ningún alumno coincide con la búsqueda." : "Todavía no hay alumnos registrados."}
          </p>
        )}

        {/* Tabla */}
        {!loading && alumnosVisibles.length > 0 && (
          <section className="space-y-2">
            <p className="text-sm text-slate-500">{textoCantidad}</p>
            <TablaAlumnos alumnos={alumnosVisibles} onVerFicha={setAlumnoFicha} accion={accion} />
          </section>
        )}
      </main>

      {alumnoFicha && <FichaAlumno alumnoId={alumnoFicha.usuarioId} onCerrar={() => setAlumnoFicha(null)} />}
    </div>
  );
}
