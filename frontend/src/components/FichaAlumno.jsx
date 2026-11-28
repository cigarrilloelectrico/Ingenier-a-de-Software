import { useEffect, useState } from "react";
import Modal from "./Modal";
import MensajeError from "./MensajeError";
import ContadorStrikes from "./ContadorStrikes";
import { ESTILO_BOTON_SECUNDARIO } from "./estilosBotones";
import { obtenerAlumnoService } from "../services/alumno.services";

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}

// Ficha de consulta de un alumno: datos, estado de la cuenta y el historial completo de strikes
export default function FichaAlumno({ alumnoId, onCerrar }) {
  const [alumno, setAlumno] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAlumno = async () => {
      try {
        const respuesta = await obtenerAlumnoService(alumnoId);
        setAlumno(respuesta.data);
      } catch (errorCarga) {
        setError(errorCarga);
      }
    };

    fetchAlumno();
  }, [alumnoId]);

  let titulo = "Ficha del alumno";
  if (alumno && alumno.nombre) titulo = `${alumno.nombre} ${alumno.apellidos}`;

  // El contador solo suma los vigentes; los anulados por un desbloqueo quedan como historial
  let strikesVigentes = 0;
  if (alumno) strikesVigentes = alumno.strikesRecibidos.filter((strike) => strike.vigente).length;

  return (
    <Modal titulo={titulo} descripcion={alumno?.correo} onCerrar={onCerrar} anchoMaximo="max-w-2xl">
      <div className="space-y-5">
        <MensajeError error={error} />
        {!alumno && !error && <p className="text-sm text-slate-500">Cargando ficha...</p>}

        {alumno && (
          <>
            {/* Datos */}
            <dl className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-slate-500">Rut</dt>
                <dd className="font-medium text-slate-900">{alumno.rut || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Carrera</dt>
                <dd className="font-medium text-slate-900">{alumno.carrera?.nombre || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Estado</dt>
                <dd className="font-medium text-slate-900">{alumno.estado}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Avisos publicados</dt>
                <dd className="font-medium text-slate-900">{alumno._count.avisos}</dd>
              </div>
            </dl>

            {/* Strikes */}
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Strikes</h3>
                <ContadorStrikes cantidad={strikesVigentes} />
              </div>

              {alumno.strikesRecibidos.length === 0 && (
                <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">
                  No tiene strikes.
                </p>
              )}

              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {alumno.strikesRecibidos.map((strike) => (
                  <li key={strike.strikeId} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {formatearFecha(strike.createdAt)} · {strike.recinto.nombre} · {strike.funcionario.nombre}{" "}
                        {strike.funcionario.apellidos}
                      </span>
                      {!strike.vigente && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                          Anulado por desbloqueo
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-slate-800">{strike.motivo}</p>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        <div className="flex justify-end">
          <button type="button" onClick={onCerrar} className={ESTILO_BOTON_SECUNDARIO}>
            Cerrar
          </button>
        </div>
      </div>
    </Modal>
  );
}
