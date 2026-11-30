import { useEffect, useRef, useState } from "react";
import { PhotoIcon } from "@heroicons/react/24/outline";
import { useOutletContext } from "react-router-dom";
import CampoSelect from "../../../components/CampoSelect";
import MensajeError from "../../../components/MensajeError";
import { useCatalogosAviso } from "../hooks/useCatalogosAviso";
import { actualizarPerfilAlumnoService } from "../services/alumno.services";

const ESTILO_CAMPO =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";
const ESTILO_BOTON =
  "rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50";

function CampoPerfil({ etiqueta, valor, onCambiar, deshabilitado = false, ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{etiqueta}</span>
      <input
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        disabled={deshabilitado}
        className={ESTILO_CAMPO}
        {...props}
      />
    </label>
  );
}

export default function PerfilAlumno() {
  const { usuario, actualizarUsuario } = useOutletContext();
  const { carreras, cargando: cargandoCarreras, error: errorCarreras } = useCatalogosAviso();
  const [datos, setDatos] = useState({
    rut: usuario.rut || "",
    nombre: usuario.nombre || "",
    apellidos: usuario.apellidos || "",
    carreraId: usuario.carreraId ? String(usuario.carreraId) : "",
  });
  const [fotografia, setFotografia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState("");
  const entradaFotoRef = useRef(null);

  const perfilCompleto = Boolean(
    usuario.rut && usuario.nombre && usuario.apellidos && usuario.carreraId && usuario.fotoUrl
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const cambiarDato = (campo, valor) => setDatos((actuales) => ({ ...actuales, [campo]: valor }));

  const cambiarFotografia = (archivo, entrada) => {
    setError(null);
    setExito("");

    if (archivo && !["image/jpeg", "image/png"].includes(archivo.type)) {
      setFotografia(null);
      setPreviewUrl(null);
      setError({ message: "La fotografía debe estar en formato JPG o PNG." });
      if (entrada) entrada.value = "";
      return;
    }
    if (archivo && archivo.size > 5 * 1024 * 1024) {
      setFotografia(null);
      setPreviewUrl(null);
      setError({ message: "La fotografía no puede superar los 5 MB." });
      if (entrada) entrada.value = "";
      return;
    }

    setFotografia(archivo);
    setPreviewUrl(archivo ? URL.createObjectURL(archivo) : null);
  };

  const guardarPerfil = async (evento) => {
    evento.preventDefault();
    setError(null);
    setExito("");

    if (perfilCompleto && !fotografia) {
      setError({ message: "Selecciona una fotografía para reemplazar la actual." });
      return;
    }
    if (!perfilCompleto && (!datos.rut || !datos.nombre || !datos.apellidos || !datos.carreraId)) {
      setError({ message: "Completa tu RUT, nombre, apellidos y carrera." });
      return;
    }
    if (!perfilCompleto && !fotografia && !usuario.fotoUrl) {
      setError({ message: "Agrega una fotografía para completar tu perfil." });
      return;
    }

    const formData = new FormData();
    if (!perfilCompleto) {
      Object.entries(datos).forEach(([campo, valor]) => formData.append(campo, valor));
    }
    if (fotografia) formData.append("fotografia", fotografia);

    setGuardando(true);
    try {
      const respuesta = await actualizarPerfilAlumnoService(formData);
      actualizarUsuario(respuesta.data);
      setFotografia(null);
      setPreviewUrl(null);
      if (entradaFotoRef.current) entradaFotoRef.current.value = "";
      setExito(perfilCompleto ? "Fotografía actualizada." : "Tu perfil quedó guardado.");
    } catch (errorPeticion) {
      setError(errorPeticion);
    } finally {
      setGuardando(false);
    }
  };

  const nombreCarrera =
    usuario.carrera?.nombre ||
    carreras.find((carrera) => String(carrera.carreraId) === String(usuario.carreraId))?.nombre ||
    "No seleccionada";
  const opcionesCarreras = usuario.carreraId && !carreras.some((carrera) => carrera.carreraId === usuario.carreraId)
    ? [...carreras, { carreraId: usuario.carreraId, nombre: nombreCarrera }]
    : carreras;
  const errorCatalogoRequerido = !perfilCompleto && !usuario.carreraId ? errorCarreras : null;
  const sinCarrerasDisponibles =
    !perfilCompleto && !usuario.carreraId && !cargandoCarreras && !errorCarreras && carreras.length === 0;
  const errorVisible =
    error ||
    errorCatalogoRequerido ||
    (sinCarrerasDisponibles ? { message: "No hay carreras disponibles para seleccionar." } : null);

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6 sm:p-8">
      <header>
        <p className="text-sm font-semibold text-blue-700">Cuenta de alumno</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Mi perfil</h1>
        <p className="mt-2 text-sm text-slate-600">
          {perfilCompleto
            ? "Consulta tus datos personales. Puedes reemplazar tu fotografía."
            : "Completa tus datos personales para poder publicar avisos."}
        </p>
      </header>

      <section className="grid gap-6 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 md:grid-cols-[10rem_1fr]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
            {previewUrl || usuario.fotoUrl ? (
              <img
                src={previewUrl || usuario.fotoUrl}
                alt="Fotografía del perfil"
                className="h-full w-full object-cover"
              />
            ) : (
              <PhotoIcon className="h-12 w-12 text-slate-400" aria-hidden="true" />
            )}
          </div>
          <span className="text-center text-xs text-slate-500">JPG o PNG, mínimo 300 × 300 px, máximo 5 MB</span>
        </div>

        <form onSubmit={guardarPerfil} className="space-y-5">
          {!perfilCompleto ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <CampoPerfil
                etiqueta="RUT"
                valor={datos.rut}
                onCambiar={(valor) => cambiarDato("rut", valor)}
                deshabilitado={Boolean(usuario.rut)}
                placeholder="12345678-9"
                maxLength={12}
                autoComplete="off"
              />
              <CampoPerfil
                etiqueta="Nombre"
                valor={datos.nombre}
                onCambiar={(valor) => cambiarDato("nombre", valor)}
                deshabilitado={Boolean(usuario.nombre)}
                placeholder="Tu nombre"
                autoComplete="given-name"
              />
              <CampoPerfil
                etiqueta="Apellidos"
                valor={datos.apellidos}
                onCambiar={(valor) => cambiarDato("apellidos", valor)}
                deshabilitado={Boolean(usuario.apellidos)}
                placeholder="Tus apellidos"
                autoComplete="family-name"
              />
              <CampoSelect
                etiqueta="Carrera"
                valor={datos.carreraId}
                onCambiar={(valor) => cambiarDato("carreraId", valor)}
                opciones={opcionesCarreras.map((carrera) => ({
                  valor: carrera.carreraId,
                  texto: carrera.nombre,
                }))}
                textoTodos={cargandoCarreras ? "Cargando carreras..." : "Selecciona tu carrera"}
                deshabilitado={Boolean(usuario.carreraId)}
              />
            </div>
          ) : (
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">RUT</dt>
                <dd className="mt-1 text-sm text-slate-800">{usuario.rut}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Nombre</dt>
                <dd className="mt-1 text-sm text-slate-800">{usuario.nombre}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Apellidos</dt>
                <dd className="mt-1 text-sm text-slate-800">{usuario.apellidos}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Carrera</dt>
                <dd className="mt-1 text-sm text-slate-800">{nombreCarrera}</dd>
              </div>
            </dl>
          )}

          <div className="space-y-1.5">
            <label htmlFor="fotografia-perfil" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {usuario.fotoUrl ? "Reemplazar fotografía" : "Fotografía"}
            </label>
            <input
              ref={entradaFotoRef}
              id="fotografia-perfil"
              type="file"
              accept="image/jpeg,image/png"
              onChange={(evento) => cambiarFotografia(evento.target.files?.[0] || null, evento.target)}
              className="block w-full text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
            />
          </div>

          <MensajeError error={errorVisible} />
          {exito && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{exito}</p>}

          <button
            type="submit"
            className={ESTILO_BOTON}
            disabled={
              guardando ||
              (!perfilCompleto &&
                !usuario.carreraId &&
                (cargandoCarreras || Boolean(errorCarreras) || carreras.length === 0))
            }
          >
            {guardando ? "Guardando..." : perfilCompleto ? "Actualizar fotografía" : "Guardar perfil"}
          </button>
        </form>
      </section>
    </main>
  );
}
