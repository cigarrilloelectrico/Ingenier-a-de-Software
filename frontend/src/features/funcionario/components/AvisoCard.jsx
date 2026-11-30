import { Link } from "react-router-dom";
import { urlFotoAviso } from "../services/aviso.services";

const ESTILOS_ESTADO = {
  Publicado: "bg-green-100 text-green-800",
  Citado: "bg-amber-100 text-amber-800",
  Entregado: "bg-blue-100 text-blue-800",
  Rechazado: "bg-red-100 text-red-800",
  Cerrado: "bg-slate-200 text-slate-700",
  Inactivo: "bg-slate-200 text-slate-500",
};

export default function AvisoCard({ aviso }) {
  const urlFoto = aviso.fotoUrl ? urlFotoAviso(aviso.fotoUrl.split("/").pop()) : null;

  const fechaPerdida = new Date(aviso.fechaPerdida).toLocaleDateString("es-CL", { timeZone: "UTC" });

  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-slate-100">
        {urlFoto ? (
          <img
            src={urlFoto}
            alt={aviso.tipoObjeto.nombre}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">Sin foto</div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-900">{aviso.tipoObjeto.nombre}</h3>
            <p className="text-xs text-slate-400">#{aviso.avisoId}</p>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS_ESTADO[aviso.estado]}`}>
            {aviso.estado}
          </span>
        </div>

        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-700">Color:</span> {aviso.color}
        </p>
        <p className="line-clamp-3 text-sm text-slate-600">{aviso.descripcion}</p>

        <dl className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
          <div>
            <dt className="text-slate-400">Recinto</dt>
            <dd className="font-medium text-slate-700">{aviso.recinto.nombre}</dd>
          </div>
          <div>
            <dt className="text-slate-400">Perdido el</dt>
            <dd className="font-medium text-slate-700">{fechaPerdida}</dd>
          </div>
          <div>
            <dt className="text-slate-400">Alumno</dt>
            <dd className="font-medium text-slate-700">{aviso.alumno.nombre} {aviso.alumno.apellidos}</dd>
          </div>
          <div>
            <dt className="text-slate-400">Publicado hace</dt>
            <dd className="font-medium text-slate-700">
              {aviso.antiguedadDias === 0 ? "hoy" : aviso.antiguedadDias === 1 ? "1 día" : `${aviso.antiguedadDias} días`}
            </dd>
          </div>
        </dl>
        {aviso.estado === "Publicado" && (
          <Link
            to={`/funcionario/coincidencias?avisoId=${aviso.avisoId}`}
            className="mt-1 block rounded-lg bg-blue-50 px-3 py-1.5 text-center text-xs font-medium text-blue-700 hover:bg-blue-100"
          >
            Ver objetos candidatos
          </Link>
        )}
      </div>
    </article>
  );
}