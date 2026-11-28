import { useEffect, useRef } from "react";
import { CheckCircleIcon, ExclamationCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";

const SEGUNDOS_VISIBLE = 5;

const ESTILOS = {
  exito: { borde: "border-l-green-500", icono: <CheckCircleIcon className="h-5 w-5 shrink-0 text-green-600" strokeWidth={2} /> },
  error: { borde: "border-l-red-500", icono: <ExclamationCircleIcon className="h-5 w-5 shrink-0 text-red-600" strokeWidth={2} /> },
};

// Notificación arriba a la derecha con el resultado de una acción; se cierra sola a los 5 segundos.
// "aviso" es { tipo: "exito" | "error", texto } o null
export default function Toast({ aviso, onCerrar }) {
  // onCerrar llega como función nueva en cada render: se guarda en un ref para que escribir en la página
  // (que vuelve a renderizar) no reinicie la cuenta regresiva
  const onCerrarRef = useRef(onCerrar);
  useEffect(() => {
    onCerrarRef.current = onCerrar;
  }, [onCerrar]);

  // Solo un aviso nuevo reinicia la cuenta
  useEffect(() => {
    if (!aviso) return;

    const temporizador = setTimeout(() => onCerrarRef.current(), SEGUNDOS_VISIBLE * 1000);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  if (!aviso) return null;

  const estilo = ESTILOS[aviso.tipo];

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm justify-end">
      <div
        role={aviso.tipo === "error" ? "alert" : "status"}
        className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-l-4 border-slate-200 bg-white p-4 shadow-lg motion-safe:animate-[entrar-toast_200ms_ease-out] ${estilo.borde}`}
      >
        {estilo.icono}
        <p className="flex-1 text-sm text-slate-800">{aviso.texto}</p>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar notificación"
          className="-m-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
        >
          <XMarkIcon className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
