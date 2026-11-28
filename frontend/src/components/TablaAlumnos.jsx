import ContadorStrikes from "./ContadorStrikes";
import Avatar from "./Avatar";
import { ESTILO_ACCION_TABLA } from "./estilosBotones";

// Color de la etiqueta según el estado de la cuenta
const ESTILOS_ESTADO = {
  Activo: "bg-green-100 text-green-800",
  Bloqueado: "bg-red-100 text-red-800",
  Desactivado: "bg-slate-200 text-slate-700",
  NoVerificado: "bg-amber-100 text-amber-800",
};
const TEXTO_ESTADO = { NoVerificado: "Sin verificar" };

// Solo muestra la tabla. "accion" es el botón propio de cada rol (asignar strike o desbloquear):
// recibe al alumno y devuelve el botón, o null si para ese alumno no corresponde
export default function TablaAlumnos({ alumnos, onVerFicha, accion }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <table className="w-full min-w-[48rem] text-left text-sm">
        <thead className="whitespace-nowrap border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3">Alumno</th>
            <th scope="col" className="px-4 py-3">Rut</th>
            <th scope="col" className="px-4 py-3">Carrera</th>
            <th scope="col" className="px-4 py-3">Strikes</th>
            <th scope="col" className="px-4 py-3">Estado</th>
            <th scope="col" className="px-4 py-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {alumnos.map((alumno) => {
            let nombre = alumno.correo;
            if (alumno.nombre) nombre = `${alumno.nombre} ${alumno.apellidos}`;

            return (
              <tr key={alumno.usuarioId} className="align-top">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar persona={alumno} />
                    <div>
                      <p className="font-medium text-slate-900">{nombre}</p>
                      <p className="text-slate-500">{alumno.correo}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-700">{alumno.rut || "—"}</td>
                <td className="px-4 py-3 text-slate-700">{alumno.carrera?.nombre || "—"}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <ContadorStrikes cantidad={alumno._count.strikesRecibidos} />
                </td>
                <td className="px-4 py-3">
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS_ESTADO[alumno.estado]}`}>
                    {TEXTO_ESTADO[alumno.estado] || alumno.estado}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onVerFicha(alumno)}
                      className={`${ESTILO_ACCION_TABLA} text-blue-800 hover:bg-blue-50`}
                    >
                      Ver ficha
                    </button>
                    {accion(alumno)}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
