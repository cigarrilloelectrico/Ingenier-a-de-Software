import { useForo } from "../hooks/useForo";
import { useCatalogosAviso } from "../hooks/useCatalogosAviso";
import AvisoCard from "../components/AvisoCard";
import CampoSelect from "../../../components/CampoSelect";
import CampoFecha from "../../../components/CampoFecha";

const OPCIONES_ESTADO = [
  { valor: "Publicado", texto: "Publicado" },
  { valor: "Citado", texto: "Citado" },
  { valor: "Entregado", texto: "Entregado" },
  { valor: "Rechazado", texto: "Rechazado" },
  { valor: "Cerrado", texto: "Cerrado" },
  { valor: "Inactivo", texto: "Inactivo" },
];

const ESTILO_BOTON_PAGINA = "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

const ESTILO_ORDEN_BASE = "flex-1 rounded-md py-1.5 text-sm font-medium transition-colors";
const ESTILO_ORDEN_ACTIVO = "bg-white text-blue-900 shadow-sm";
const ESTILO_ORDEN_INACTIVO = "text-slate-500";

export default function Foro() {
  const {
    avisos,
    filtros,
    loading,
    error,
    cambiarFiltro,
    limpiarFiltros,
    paginaSiguiente,
    paginaAnterior,
    hayPaginaSiguiente,
    hayPaginaAnterior,
  } = useForo();
  const { recintos, tiposObjeto } = useCatalogosAviso();

  const opcionesRecinto = recintos.map((recinto) => ({ valor: recinto.recintoId, texto: recinto.nombre }));
  const opcionesTipoObjeto = tiposObjeto.map((tipo) => ({ valor: tipo.tipoObjetoId, texto: tipo.nombre }));

  return (
    <div>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Foro de avisos</h1>
          <p className="text-sm text-slate-500">Avisos de pérdida publicados por los alumnos de toda la universidad (RF18)</p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Filtros</h2>
            <button
              onClick={limpiarFiltros}
              disabled={loading}
              className="text-sm font-medium text-blue-700 hover:text-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Limpiar filtros
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CampoSelect
              etiqueta="Tipo de objeto"
              valor={filtros.tipoObjetoId}
              onCambiar={(valor) => cambiarFiltro("tipoObjetoId", valor)}
              opciones={opcionesTipoObjeto}
            />
            <CampoSelect
              etiqueta="Recinto"
              valor={filtros.recintoId}
              onCambiar={(valor) => cambiarFiltro("recintoId", valor)}
              opciones={opcionesRecinto}
            />
            <CampoSelect
              etiqueta="Estado"
              valor={filtros.estado}
              onCambiar={(valor) => cambiarFiltro("estado", valor)}
              opciones={OPCIONES_ESTADO}
            />
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Orden</span>
              <div className="flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => cambiarFiltro("orden", "reciente")}
                  className={`${ESTILO_ORDEN_BASE} ${filtros.orden === "reciente" ? ESTILO_ORDEN_ACTIVO : ESTILO_ORDEN_INACTIVO}`}
                >
                  Recientes
                </button>
                <button
                  type="button"
                  onClick={() => cambiarFiltro("orden", "antiguo")}
                  className={`${ESTILO_ORDEN_BASE} ${filtros.orden === "antiguo" ? ESTILO_ORDEN_ACTIVO : ESTILO_ORDEN_INACTIVO}`}
                >
                  Más antiguos
                </button>
              </div>
            </div>
            <CampoFecha etiqueta="Perdido desde" valor={filtros.fechaDesde} onCambiar={(valor) => cambiarFiltro("fechaDesde", valor)} />
            <CampoFecha etiqueta="Perdido hasta" valor={filtros.fechaHasta} onCambiar={(valor) => cambiarFiltro("fechaHasta", valor)} />
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Con "Estado" en blanco se ocultan los avisos cerrados, entregados e inactivos, porque ya no sirven para cruzar con el inventario.
          </p>
        </section>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
        )}

        {loading && <p className="p-8 text-center text-slate-500">Cargando avisos...</p>}

        {!loading && !error && avisos.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            No hay avisos que coincidan con los filtros.
          </p>
        )}

        {!loading && avisos.length > 0 && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {avisos.map((aviso) => (
              <AvisoCard key={aviso.avisoId} aviso={aviso} />
            ))}
          </section>
        )}

        <nav className="flex items-center justify-between">
          <button className={ESTILO_BOTON_PAGINA} onClick={paginaAnterior} disabled={!hayPaginaAnterior || loading}>
            ← Anterior
          </button>
          <span className="text-sm text-slate-600">Página {filtros.pagina}</span>
          <button className={ESTILO_BOTON_PAGINA} onClick={paginaSiguiente} disabled={!hayPaginaSiguiente || loading}>
            Siguiente →
          </button>
        </nav>
      </main>
    </div>
  );
}