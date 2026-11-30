import { useEffect, useRef, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useCatalogosAviso } from "../hooks/useCatalogosAviso";
import { crearAvisoService } from "../services/aviso.services";
import CampoSelect from "../../../components/CampoSelect";
import CampoColor from "../../../components/CampoColor";
import CampoFecha from "../../../components/CampoFecha";

function fechaLocalParaInput(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

const HOY = new Date();
const FECHA_MAXIMA = fechaLocalParaInput(HOY);
const FECHA_MINIMA = fechaLocalParaInput(new Date(HOY.getTime() - 180 * 24 * 60 * 60 * 1000));

function crearFormularioInicial() {
  return {
    tipoObjetoId: "",
    recintoId: "",
    color: "",
    descripcion: "",
    fechaPerdida: fechaLocalParaInput(new Date()),
  };
}

const ESTILO_BOTON_PRIMARIO =
  "rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50";
const ESTILO_BOTON_SECUNDARIO =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50";

export default function CrearAviso() {
  const { recintos, tiposObjeto, cargando } = useCatalogosAviso();

  const [paso, setPaso] = useState("formulario");
  const [valores, setValores] = useState(crearFormularioInicial);
  const [fotografia, setFotografia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const entradaFotoRef = useRef(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [avisoCreado, setAvisoCreado] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const cambiarValor = (campo, valor) => setValores({ ...valores, [campo]: valor });
  const cambiarFotografia = (archivo) => {
    setFotografia(archivo);
    setPreviewUrl(archivo ? URL.createObjectURL(archivo) : null);
    if (!archivo && entradaFotoRef.current) entradaFotoRef.current.value = "";
  };
  const botonQuitarFoto = (
    <button
      type="button"
      onClick={() => cambiarFotografia(null)}
      aria-label="Quitar foto"
      title="Quitar foto"
      className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow ring-1 ring-slate-200 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      <XMarkIcon className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  const nombreTipoObjeto = tiposObjeto.find((t) => String(t.tipoObjetoId) === String(valores.tipoObjetoId))?.nombre;
  const nombreRecinto = recintos.find((r) => String(r.recintoId) === String(valores.recintoId))?.nombre;

  const irAConfirmar = (evento) => {
    evento.preventDefault();

    if (!valores.tipoObjetoId || !valores.recintoId || !valores.color || !valores.fechaPerdida) {
      setError({ message: "Completa todos los campos antes de continuar.", detalles: [] });
      return;
    }
    if (valores.descripcion.trim().length < 10) {
      setError({ message: "Las marcas o señas particulares deben tener al menos 10 caracteres.", detalles: [] });
      return;
    }

    setError(null);
    setPaso("confirmacion");
  };

  const publicar = async () => {
    setEnviando(true);
    setError(null);

    try {
      const formData = new FormData();
      Object.entries(valores).forEach(([campo, valor]) => formData.append(campo, valor));
      if (fotografia) formData.append("fotografia", fotografia);

      const res = await crearAvisoService(formData);
      setAvisoCreado(res.data);
      setPaso("exito");
    } catch (err) {
      setError(err);
      setPaso("formulario");
    } finally {
      setEnviando(false);
    }
  };

  const nuevoAviso = () => {
    setValores(crearFormularioInicial());
    cambiarFotografia(null);
    setAvisoCreado(null);
    setError(null);
    setPaso("formulario");
  };

  if (paso === "exito") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md space-y-4 rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <h1 className="text-xl font-bold text-slate-900">Aviso publicado</h1>
          <p className="text-sm text-slate-600">
            Tu aviso de "{avisoCreado?.tipoObjeto?.nombre}" quedó registrado. Un funcionario lo revisará junto con los
            objetos que ha encontrado; si corresponde, te contactará por correo para citarte.
          </p>
          <button onClick={nuevoAviso} className={ESTILO_BOTON_PRIMARIO}>
            Publicar otro aviso
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-2xl px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Publicar aviso de pérdida</h1>
          <p className="text-sm text-slate-500">
            El sistema no te muestra los objetos encontrados: describe lo que perdiste y un funcionario lo comparará (RF9).
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-6">
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error.message}</p>
            {error.detalles?.length > 0 && (
              <ul className="mt-2 list-disc pl-5">
                {error.detalles.map((detalle, indice) => (
                  <li key={indice}>{detalle}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {paso === "formulario" && (
          <form onSubmit={irAConfirmar} className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <CampoSelect
              etiqueta="Tipo de objeto"
              valor={valores.tipoObjetoId}
              onCambiar={(valor) => cambiarValor("tipoObjetoId", valor)}
              opciones={tiposObjeto.map((t) => ({ valor: t.tipoObjetoId, texto: t.nombre }))}
              textoTodos={cargando ? "Cargando..." : "Selecciona un tipo..."}
            />

            <CampoColor
              etiqueta="Color"
              valor={valores.color}
              onCambiar={(valor) => cambiarValor("color", valor)}
              placeholder="Ej: Negro o negro con detalles rojos"
            />

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Marcas o señas particulares
              </span>
              <textarea
                value={valores.descripcion}
                onChange={(evento) => cambiarValor("descripcion", evento.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Describe el objeto con el mayor detalle posible: marca, rayones, stickers, contenido..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10"
              />
              <span
                className={`text-right text-xs ${valores.descripcion.trim().length < 10 ? "text-amber-600" : "text-slate-400"}`}
              >
                {valores.descripcion.trim().length}/500 (mínimo 10)
              </span>
            </label>

            <CampoSelect
              etiqueta="Recinto donde lo perdiste"
              valor={valores.recintoId}
              onCambiar={(valor) => cambiarValor("recintoId", valor)}
              opciones={recintos.map((r) => ({ valor: r.recintoId, texto: r.nombre }))}
              textoTodos={cargando ? "Cargando..." : "Selecciona un recinto..."}
            />

            <CampoFecha
              etiqueta="Fecha de la pérdida"
              valor={valores.fechaPerdida}
              onCambiar={(valor) => cambiarValor("fechaPerdida", valor)}
              min={FECHA_MINIMA}
              max={FECHA_MAXIMA}
            />

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Foto (opcional)</span>
              <div className="flex items-center gap-3">
                <input
                  ref={entradaFotoRef}
                  id="fotografia-aviso"
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={(evento) => cambiarFotografia(evento.target.files[0] || null)}
                  className="peer sr-only"
                />
                <label
                  htmlFor="fotografia-aviso"
                  className={`${ESTILO_BOTON_SECUNDARIO} inline-flex cursor-pointer items-center peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600`}
                >
                  Elegir archivo
                </label>
                <span className="min-w-0 truncate text-sm text-slate-600">
                  {fotografia?.name || "Ningún archivo seleccionado"}
                </span>
              </div>
              {previewUrl && (
                <div className="relative mt-2 h-32 w-32">
                  <img src={previewUrl} alt="Vista previa" className="h-full w-full rounded-lg object-cover" />
                  {botonQuitarFoto}
                </div>
              )}
            </div>

            <button type="submit" className={`${ESTILO_BOTON_PRIMARIO} w-full`}>
              Revisar antes de publicar
            </button>
          </form>
        )}

        {paso === "confirmacion" && (
          <div className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              Revisa que todo esté correcto. Podrás editar o retirar este aviso mientras siga publicado.
            </p>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate-400">Tipo de objeto</dt>
                <dd className="font-medium text-slate-800">{nombreTipoObjeto}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Color</dt>
                <dd className="font-medium text-slate-800">{valores.color}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Marcas o señas</dt>
                <dd className="font-medium text-slate-800">{valores.descripcion}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Recinto</dt>
                <dd className="font-medium text-slate-800">{nombreRecinto}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Fecha de la pérdida</dt>
                <dd className="font-medium text-slate-800">{valores.fechaPerdida}</dd>
              </div>
              {previewUrl && (
                <div>
                  <dt className="text-slate-400">Foto</dt>
                  <div className="relative mt-1 h-32 w-32">
                    <img src={previewUrl} alt="Vista previa" className="h-full w-full rounded-lg object-cover" />
                    {botonQuitarFoto}
                  </div>
                </div>
              )}
            </dl>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setPaso("formulario")} className={ESTILO_BOTON_SECUNDARIO} disabled={enviando}>
                Volver a editar
              </button>
              <button type="button" onClick={publicar} className={ESTILO_BOTON_PRIMARIO} disabled={enviando}>
                {enviando ? "Publicando..." : "Confirmar y publicar"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}