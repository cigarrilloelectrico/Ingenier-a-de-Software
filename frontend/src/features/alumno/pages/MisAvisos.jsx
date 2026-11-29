import { useEffect, useRef, useState } from "react";
import CampoFecha from "../../../components/CampoFecha";
import CampoSelect from "../../../components/CampoSelect";
import CampoTexto from "../../../components/CampoTexto";
import { urlArchivoSubido } from "../../../services/media.services";
import { useCatalogosAviso } from "../hooks/useCatalogosAviso";
import {
  actualizarAvisoService,
  eliminarAvisoService,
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
const ESTILO_BOTON =
  "rounded-lg px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

function fechaParaInput(fecha) {
  return new Date(fecha).toISOString().split("T")[0];
}

export default function MisAvisos() {
  const { recintos, tiposObjeto } = useCatalogosAviso();
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [valores, setValores] = useState(FORMULARIO_INICIAL);
  const [fotografia, setFotografia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState(null);
  const entradaFotoRef = useRef(null);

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

  const retirarAviso = async (avisoId) => {
    if (!window.confirm("¿Retirar este aviso? Dejará de aparecer como publicado, pero se conservará en tu historial.")) {
      return;
    }

    setError(null);
    try {
      await eliminarAvisoService(avisoId);
      setAvisos((actuales) => actuales.map((aviso) => (
        aviso.avisoId === avisoId ? { ...aviso, estado: "Inactivo" } : aviso
      )));
    } catch (err) {
      setError(err.message);
    }
  };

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

        {!cargando && avisos.map((aviso) => (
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
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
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
                </dl>
                {aviso.estado === "Publicado" && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => comenzarEdicion(aviso)}
                      className={`${ESTILO_BOTON} bg-blue-50 text-blue-800 hover:bg-blue-100`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => retirarAviso(aviso.avisoId)}
                      className={`${ESTILO_BOTON} bg-red-50 text-red-700 hover:bg-red-100`}
                    >
                      Retirar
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
                  <CampoTexto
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
    </div>
  );
}
