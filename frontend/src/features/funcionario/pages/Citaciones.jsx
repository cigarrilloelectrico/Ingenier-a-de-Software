import { useState } from "react";
import { useCitaciones } from "../hooks/useCitaciones";
import ResolverCitacionModal from "../components/ResolverCitacionModal";
import CampoTexto from "../../../components/CampoTexto";
import MensajeError from "../../../components/MensajeError";
import { ESTILO_BOTON_PRIMARIO } from "../../../components/estilosBotones";
import { coincideBusqueda } from "../../../utils/busqueda";

export default function Citaciones() {
  const { citaciones, loading, error, recargar } = useCitaciones();
  const [citacionAResolver, setCitacionAResolver] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const citacionesFiltradas = citaciones.filter((citacion) =>
    coincideBusqueda(
      [citacion.aviso.alumno.nombre, citacion.aviso.alumno.apellidos],
      busqueda
    )
  );

  return (
    <div>
      <header className="border-b border-slate-200 bg-white">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Citaciones vigentes</h1>
          <p className="text-sm text-slate-500">Alumnos citados a presentarse por un objeto, pendientes de resolver (RF21-25).</p>
        </div>
      </header>

      <main className="space-y-4 px-6 py-6">
        <MensajeError error={error} />

        {loading && <p className="p-8 text-center text-slate-500">Cargando citaciones...</p>}

        {!loading && citaciones.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            No hay citaciones vigentes en tu recinto.
          </p>
        )}

        {!loading && citaciones.length > 0 && (
          <>
            <div className="max-w-md">
              <CampoTexto
                etiqueta="Buscar alumno"
                valor={busqueda}
                onCambiar={setBusqueda}
                placeholder="Escribe el nombre o apellido"
              />
            </div>
            {citacionesFiltradas.length === 0 ? (
              <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
                No hay citaciones que coincidan con ese nombre.
              </p>
            ) : (
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {citacionesFiltradas.map((citacion) => (
              <article key={citacion.citacionId} className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <h3 className="font-semibold text-slate-900">Aviso #{citacion.aviso.avisoId}</h3>
                <p className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Alumno:</span>{" "}
                  {citacion.aviso.alumno.nombre} {citacion.aviso.alumno.apellidos}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Declaró perder:</span> {citacion.aviso.color} ·{" "}
                  {citacion.aviso.descripcion}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Objeto en custodia:</span> {citacion.objeto.color} ·{" "}
                  {citacion.objeto.descripcion}
                </p>
                <button
                  type="button"
                  onClick={() => setCitacionAResolver(citacion)}
                  className={`${ESTILO_BOTON_PRIMARIO} mt-auto`}
                >
                  Resolver
                </button>
              </article>
                ))}
              </section>
            )}
          </>
        )}

        {citacionAResolver && (
          <ResolverCitacionModal
            citacion={citacionAResolver}
            onResuelto={() => {
              setCitacionAResolver(null);
              recargar();
            }}
            onCerrar={() => setCitacionAResolver(null)}
          />
        )}
      </main>
    </div>
  );
}