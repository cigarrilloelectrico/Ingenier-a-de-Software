import { useBitacora } from "../hooks/useBitacora";

const ESTILO_BOTON_PAGINA =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

// Historial de acciones del administrador, solo lectura
export default function Bitacora() {
  const { registros, pagina, loading, error, paginaSiguiente, paginaAnterior, hayPaginaSiguiente, hayPaginaAnterior } = useBitacora();

  return (
    <div>
      {/* Encabezado */}
      <header className="border-b border-slate-200 bg-white">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Bitácora</h1>
          <p className="text-sm text-slate-500">Acciones realizadas por los administradores</p>
        </div>
      </header>

      <main className="space-y-6 px-6 py-6">
        {/* Error del backend (ej: sesión expirada) */}
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
        )}

        {/* Cargando */}
        {loading && <p className="p-8 text-center text-slate-500">Cargando bitácora...</p>}

        {/* Sin registros */}
        {!loading && !error && registros.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            No hay registros en la bitácora.
          </p>
        )}

        {/* Tabla de registros */}
        {!loading && registros.length > 0 && (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="whitespace-nowrap border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Fecha</th>
                  <th scope="col" className="px-4 py-3">Administrador</th>
                  <th scope="col" className="px-4 py-3">Acción</th>
                  <th scope="col" className="px-4 py-3">Tabla</th>
                  <th scope="col" className="px-4 py-3">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registros.map((registro) => (
                  <tr key={registro.bitacoraId}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {new Date(registro.createdAt).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" })}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{registro.administrador.nombre} {registro.administrador.apellidos}</p>
                      <p className="text-slate-500">{registro.administrador.correo}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{registro.tipoAccion}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{registro.tablaAfectada}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">#{registro.registroAfectadoId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        <nav className="flex items-center justify-between">
          <button className={ESTILO_BOTON_PAGINA} onClick={paginaAnterior} disabled={!hayPaginaAnterior || loading}>
            ← Anterior
          </button>
          <span className="text-sm text-slate-600">Página {pagina}</span>
          <button className={ESTILO_BOTON_PAGINA} onClick={paginaSiguiente} disabled={!hayPaginaSiguiente || loading}>
            Siguiente →
          </button>
        </nav>
      </main>
    </div>
  );
}
