import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import CampoFecha from "../../../components/CampoFecha";
import CampoSelect from "../../../components/CampoSelect";
import CampoColor from "../../../components/CampoColor";
import Modal from "../../../components/Modal";
import { urlArchivoSubido } from "../../../services/media.services";
import { useCatalogosAviso } from "../hooks/useCatalogosAviso";
import {
  actualizarAvisoService,
  cerrarAvisoService,
  obtenerMisAvisosService,
} from "../services/aviso.services";

const HOY = new Date();
const FECHA_MAXIMA = HOY.toISOString().split("T")[0];
const FECHA_MINIMA = new Date(HOY.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
const FORMULARIO_INICIAL = {
  tipoObjetoId: "",
  recintoId: "",
  color: "",
  descripcion: "",
  fechaPerdida: "",
};
const ESTADOS_FILTRO = [
  { valor: "Publicado", texto: "Publicados" },
  { valor: "Citado", texto: "Citados" },
  { valor: "Entregado", texto: "Entregados" },
  { valor: "Rechazado", texto: "Rechazados" },
  { valor: "Cerrado", texto: "Cerrados" },
  { valor: "Inactivo", texto: "Inactivos" },
];
const MOTIVOS_CIERRE = [
  { valor: "Recuperado", texto: "Recuperé el objeto por mi cuenta" },
  { valor: "ErrorAlDeclarar", texto: "Publiqué el aviso por error" },
];
const ESTILOS_ESTADO = {
  Publicado: "bg-green-100 text-green-800",
  Citado: "bg-amber-100 text-amber-800",
  Entregado: "bg-blue-100 text-blue-800",
  Rechazado: "bg-red-100 text-red-800",
  Cerrado: "bg-slate-200 text-slate-700",
  Inactivo: "bg-slate-200 text-slate-500",
};
const ESTADOS_CERRABLES = ["Publicado", "Citado", "Rechazado"];
const ESTILO_BOTON =
  "rounded-lg px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

function fechaParaInput(fecha) {
  return new Date(fecha).toISOString().split("T")[0];
}

function cargarEstadosGuardados(clave) {
  try {
    const guardados = window.localStorage.getItem(clave);
    if (guardados === null) {
      return { estados: ESTADOS_FILTRO.map((estado) => estado.valor), error: null };
    }

    const estados = JSON.parse(guardados);
    if (!Array.isArray(estados) || estados.some((estado) => !ESTADOS_FILTRO.some((opcion) => opcion.valor === estado))) {
      throw new Error("Las preferencias guardadas tienen un formato inválido.");
    }

    return {
      estados: ESTADOS_FILTRO.map((estado) => estado.valor).filter((estado) => estados.includes(estado)),
      error: null,
    };
  } catch (error) {
    console.error("No se pudieron cargar las preferencias de Mis avisos:", error);
    return {
      estados: ESTADOS_FILTRO.map((estado) => estado.valor),
      error: "No se pudieron cargar tus preferencias de filtro guardadas.",
    };
  }
}

export default function MisAvisos() {
  const { usuario } = useOutletContext();
  const clavePreferencias = `ubbica:mis-avisos:estados:${usuario.usuarioId}`;
  const [preferenciasIniciales] = useState(() => cargarEstadosGuardados(clavePreferencias));
  const { recintos, tiposObjeto } = useCatalogosAviso();
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [valores, setValores] = useState(FORMULARIO_INICIAL);
  const [fotografia, setFotografia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState(null);
  const [avisoCierre, setAvisoCierre] = useState(null);
  const [motivoCierre, setMotivoCierre] = useState("");
  const [comentarioCierre, setComentarioCierre] = useState("");
  const [errorCierre, setErrorCierre] = useState(null);
  const [cerrando, setCerrando] = useState(false);
  const [estadosSeleccionados, setEstadosSeleccionados] = useState(preferenciasIniciales.estados);
  const [errorPreferencias, setErrorPreferencias] = useState(preferenciasIniciales.error);
  const entradaFotoRef = useRef(null);
  const avisosFiltrados = avisos.filter((aviso) => estadosSeleccionados.includes(aviso.estado));

  useEffect(() => {
    let cancelado = false;

    obtenerMisAvisosService()
      .then((res) => {
        if (!cancelado) setAvisos(res.data || []);
      })
      .catch((err) => {
        if (!cancelado) setError(err.message);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const cambiarValor = (campo, valor) => setValores((actuales) => ({ ...actuales, [campo]: valor }));

  const comenzarEdicion = (aviso) => {
    setError(null);
    setEditandoId(aviso.avisoId);
    setValores({
      tipoObjetoId: String(aviso.tipoObjetoId),
      recintoId: String(aviso.recintoId),
      color: aviso.color,
      descripcion: aviso.descripcion,
      fechaPerdida: fechaParaInput(aviso.fechaPerdida),
    });
    setFotografia(null);
    setPreviewUrl(null);
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setValores(FORMULARIO_INICIAL);
    setFotografia(null);
    setPreviewUrl(null);
  };

  const seleccionarFoto = (evento) => {
    const archivo = evento.target.files[0] || null;
    setFotografia(archivo);
    setPreviewUrl(archivo ? URL.createObjectURL(archivo) : null);
  };

  const guardarCambios = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError(null);

    try {
      const formData = new FormData();
      Object.entries(valores).forEach(([campo, valor]) => formData.append(campo, valor));
      if (fotografia) formData.append("fotografia", fotografia);

      const res = await actualizarAvisoService(editandoId, formData);
      setAvisos((actuales) => actuales.map((aviso) => (
        aviso.avisoId === editandoId ? res.data : aviso
      )));
      cancelarEdicion();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const abrirCierre = (aviso) => {
    setAvisoCierre(aviso);
    setMotivoCierre("");
    setComentarioCierre("");
    setErrorCierre(null);
  };

  const cancelarCierre = () => {
    setAvisoCierre(null);
    setMotivoCierre("");
    setComentarioCierre("");
    setErrorCierre(null);
  };

  const cerrarAviso = async (evento) => {
    evento.preventDefault();
    if (!avisoCierre || !motivoCierre) return;

    setCerrando(true);
    setErrorCierre(null);
    try {
      const resultado = await cerrarAvisoService(avisoCierre.avisoId, {
        motivoCierre,
        comentarioCierre: comentarioCierre.trim(),
      });
      setAvisos((actuales) => actuales.map((aviso) => (
        aviso.avisoId === avisoCierre.avisoId ? resultado.data : aviso
      )));
      if (editandoId === avisoCierre.avisoId) cancelarEdicion();
      cancelarCierre();
    } catch (err) {
      setErrorCierre(err.message);
    } finally {
      setCerrando(false);
    }
  };

  const cambiarFiltroEstado = (estado) => {
    const nuevosEstados = estadosSeleccionados.includes(estado)
      ? estadosSeleccionados.filter((seleccionado) => seleccionado !== estado)
      : [...estadosSeleccionados, estado];
    guardarEstadosSeleccionados(nuevosEstados);
  };
  const guardarEstadosSeleccionados = (estados) => {
    setEstadosSeleccionados(estados);
    try {
      window.localStorage.setItem(clavePreferencias, JSON.stringify(estados));
      setErrorPreferencias(null);
    } catch (error) {
      console.error("No se pudieron guardar las preferencias de Mis avisos:", error);
      setErrorPreferencias("No se pudieron guardar tus preferencias de filtro.");
    }
  };
  const mostrarTodosLosEstados = () =>
    guardarEstadosSeleccionados(ESTADOS_FILTRO.map((estado) => estado.valor));

  return (
    <div>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Mis avisos</h1>
          <p className="text-sm text-slate-500">Aquí solo aparecen tus avisos. Puedes editarlos o retirarlos mientras sigan publicados.</p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-6 py-6">
        {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {cargando && <p className="p-8 text-center text-slate-500">Cargando tus avisos...</p>}
        {!cargando && !error && avisos.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            Todavía no has publicado avisos.
          </p>
        )}

        {!cargando && !error && avisos.length > 0 && (
          <section
            aria-labelledby="filtro-estados-titulo"
            className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
          >
            <h2 id="filtro-estados-titulo" className="mb-3 text-sm font-semibold text-slate-800">
              Estados que quieres ver
            </h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {ESTADOS_FILTRO.map((estado) => (
                <label key={estado.valor} className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={estadosSeleccionados.includes(estado.valor)}
                    onChange={() => cambiarFiltroEstado(estado.valor)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-600"
                  />
                  {estado.texto}
                </label>
              ))}
              {estadosSeleccionados.length !== ESTADOS_FILTRO.length && (
                <button
                  type="button"
                  onClick={mostrarTodosLosEstados}
                  className="text-sm font-medium text-blue-800 underline decoration-blue-300 underline-offset-2 hover:text-blue-950"
                >
                  Mostrar todos
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Mostrando {avisosFiltrados.length} de {avisos.length} avisos
            </p>
            {errorPreferencias && (
              <p role="status" className="mt-2 text-xs text-amber-700">{errorPreferencias}</p>
            )}
          </section>
        )}

        {!cargando && !error && avisos.length > 0 && avisosFiltrados.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm ring-1 ring-slate-200">
            No hay avisos con los estados seleccionados.
          </p>
        )}

        {!cargando && avisosFiltrados.map((aviso) => (
          <article key={aviso.avisoId} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="h-32 w-32 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {editandoId === aviso.avisoId ? (
                  <>
                    <button
                      type="button"
                      onClick={() => entradaFotoRef.current?.click()}
                      aria-label={aviso.fotoUrl ? "Cambiar foto del aviso" : "Agregar foto al aviso"}
                      className="group relative h-full w-full focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {(previewUrl || aviso.fotoUrl) ? (
                        <img
                          src={previewUrl || urlArchivoSubido(aviso.fotoUrl.split("/").pop())}
                          alt={`Foto del aviso ${aviso.avisoId}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-sm text-slate-500">
                          Sin foto
                        </span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 px-2 py-1.5 text-xs font-medium text-white">
                        {previewUrl ? "Foto nueva" : aviso.fotoUrl ? "Cambiar foto" : "Agregar foto"}
                      </span>
                    </button>
                    <input
                      ref={entradaFotoRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={seleccionarFoto}
                      className="sr-only"
                    />
                  </>
                ) : aviso.fotoUrl ? (
                  <img
                    src={urlArchivoSubido(aviso.fotoUrl.split("/").pop())}
                    alt={`Foto del aviso ${aviso.avisoId}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">Sin foto</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-semibold text-slate-900">Aviso #{aviso.avisoId}</h2>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${ESTILOS_ESTADO[aviso.estado] || "bg-slate-100 text-slate-700"}`}
                  >
                    {aviso.estado === "Inactivo" ? "Retirado" : aviso.estado}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Tipo de objeto</dt>
                    <dd className="mt-1 font-medium text-slate-800">{aviso.tipoObjeto.nombre}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Color</dt>
                    <dd className="mt-1 text-slate-700">{aviso.color}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Recinto</dt>
                    <dd className="mt-1 text-slate-700">{aviso.recinto.nombre}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Fecha de pérdida</dt>
                    <dd className="mt-1 text-slate-700">
                      {new Date(aviso.fechaPerdida).toLocaleDateString("es-CL", { timeZone: "UTC" })}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Marcas o señas particulares</dt>
                    <dd className="mt-1 whitespace-pre-wrap break-words text-slate-700">{aviso.descripcion}</dd>
                  </div>
                  {aviso.estado === "Cerrado" && aviso.motivoCierre && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Motivo del cierre</dt>
                      <dd className="mt-1 text-slate-700">
                        {MOTIVOS_CIERRE.find((motivo) => motivo.valor === aviso.motivoCierre)?.texto || aviso.motivoCierre}
                      </dd>
                      {aviso.comentarioCierre && (
                        <dd className="mt-1 whitespace-pre-wrap break-words text-slate-600">{aviso.comentarioCierre}</dd>
                      )}
                    </div>
                  )}
                </dl>
                {aviso.estado === "Citado" && aviso.citaciones?.[0] && (
                  <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    <p className="font-medium">Te citaron a presentarte por este objeto</p>
                    <p>
                      {aviso.citaciones[0].objeto.recinto.nombre} · Horario: {aviso.citaciones[0].objeto.recinto.horarioAtencion}
                    </p>
                  </div>
                )}

                {ESTADOS_CERRABLES.includes(aviso.estado) && (
                  <div className="flex gap-2 pt-1">
                    {aviso.estado === "Publicado" && (
                      <button
                        type="button"
                        onClick={() => comenzarEdicion(aviso)}
                        className={`${ESTILO_BOTON} bg-blue-50 text-blue-800 hover:bg-blue-100`}
                      >
                        Editar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => abrirCierre(aviso)}
                      className={`${ESTILO_BOTON} bg-red-50 text-red-700 hover:bg-red-100`}
                    >
                      Cerrar aviso
                    </button>
                  </div>
                )}
              </div>
            </div>

            {editandoId === aviso.avisoId && (
              <form onSubmit={guardarCambios} className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <CampoSelect
                    etiqueta="Tipo de objeto"
                    valor={valores.tipoObjetoId}
                    onCambiar={(valor) => cambiarValor("tipoObjetoId", valor)}
                    opciones={tiposObjeto.map((tipo) => ({ valor: tipo.tipoObjetoId, texto: tipo.nombre }))}
                    textoTodos="Selecciona un tipo..."
                  />
                  <CampoColor
                    etiqueta="Color"
                    valor={valores.color}
                    onCambiar={(valor) => cambiarValor("color", valor)}
                  />
                  <CampoSelect
                    etiqueta="Recinto"
                    valor={valores.recintoId}
                    onCambiar={(valor) => cambiarValor("recintoId", valor)}
                    opciones={recintos.map((recinto) => ({ valor: recinto.recintoId, texto: recinto.nombre }))}
                    textoTodos="Selecciona un recinto..."
                  />
                  <CampoFecha
                    etiqueta="Fecha de la pérdida"
                    valor={valores.fechaPerdida}
                    onCambiar={(valor) => cambiarValor("fechaPerdida", valor)}
                    min={FECHA_MINIMA}
                    max={FECHA_MAXIMA}
                  />
                </div>
                <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Marcas o señas particulares
                  <textarea
                    value={valores.descripcion}
                    onChange={(evento) => cambiarValor("descripcion", evento.target.value)}
                    maxLength={500}
                    rows={4}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal normal-case text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10"
                  />
                  <span className="text-xs font-normal normal-case text-slate-500">
                    Entre 10 y 500 caracteres.
                  </span>
                </label>
                <p className="text-xs text-slate-500">
                  Para cambiar la foto, haz clic en la imagen o en el cuadro “Sin foto”.
                </p>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={cancelarEdicion} disabled={guardando} className={`${ESTILO_BOTON} border border-slate-300 text-slate-700`}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={guardando} className={`${ESTILO_BOTON} bg-blue-900 text-white hover:bg-blue-800`}>
                    {guardando ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              </form>
            )}
          </article>
        ))}
      </main>
      {avisoCierre && (
        <Modal
          titulo="Cerrar aviso"
          descripcion="Dejará de aparecer como publicado y se conservará en tu historial. Esta acción es definitiva."
          onCerrar={cerrando ? undefined : cancelarCierre}
        >
          <form onSubmit={cerrarAviso} className="space-y-4">
            {errorCierre && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorCierre}</p>
            )}
            <CampoSelect
              etiqueta="Motivo del cierre"
              valor={motivoCierre}
              onCambiar={setMotivoCierre}
              opciones={MOTIVOS_CIERRE}
              textoTodos="Selecciona un motivo..."
            />
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Comentario (opcional)
              </span>
              <textarea
                value={comentarioCierre}
                onChange={(evento) => setComentarioCierre(evento.target.value)}
                maxLength={200}
                rows={3}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10"
              />
              <span className="text-right text-xs text-slate-400">{comentarioCierre.length}/200</span>
            </label>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={cancelarCierre}
                disabled={cerrando}
                className={`${ESTILO_BOTON} border border-slate-300 text-slate-700`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={cerrando || !motivoCierre}
                className={`${ESTILO_BOTON} bg-red-700 text-white hover:bg-red-800`}
              >
                {cerrando ? "Cerrando..." : "Confirmar cierre"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}