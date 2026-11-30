// Color de la etiqueta según el estado del recinto
const ESTILOS_ESTADO = {
  Activo: "bg-green-100 text-green-800",
  Inactivo: "bg-slate-200 text-slate-700",
};
const ESTILO_ACCION =
  "rounded-md px-2 py-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40";

// Solo muestra la tabla: cada acción avisa a la página, que abre el modal que corresponde
export default function TablaRecintos({ recintos, onEditar, onDesactivar, onReactivar }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="whitespace-nowrap border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3">Recinto</th>
            <th scope="col" className="px-4 py-3">Horario de atención</th>
            <th scope="col" className="px-4 py-3">Estado</th>
            <th scope="col" className="px-4 py-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {recintos.map((recinto) => {
            const estaActivo = recinto.estado === "Activo";

            return (
              <tr key={recinto.recintoId} className="align-top">
                <td className="px-4 py-3 font-medium text-slate-900">{recinto.nombre}</td>
                <td className="px-4 py-3 text-slate-700">{recinto.horarioAtencion}</td>
                <td className="px-4 py-3">
                  <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS_ESTADO[recinto.estado]}`}>
                    {recinto.estado}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEditar(recinto)}
                      className={`${ESTILO_ACCION} text-blue-800 hover:bg-blue-50`}
                    >
                      Editar
                    </button>
                    {estaActivo ? (
                      <button
                        type="button"
                        onClick={() => onDesactivar(recinto)}
                        className={`${ESTILO_ACCION} w-24 text-center text-red-700 hover:bg-red-50`}
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReactivar(recinto)}
                        className={`${ESTILO_ACCION} w-24 text-center text-green-800 hover:bg-green-50`}
                      >
                        Reactivar
                      </button>
                    )}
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
