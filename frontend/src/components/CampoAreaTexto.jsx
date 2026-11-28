// Texto largo (motivos, fundamentos) con contador: muestra cuántos caracteres lleva sobre el mínimo y el máximo
export default function CampoAreaTexto({ etiqueta, valor, onCambiar, minimo, maximo, placeholder, autoFocus = false }) {
  const largo = valor.trim().length;

  let colorContador = "text-slate-400";
  if (largo > 0 && largo < minimo) colorContador = "text-amber-600";

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{etiqueta}</span>
      <textarea
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        placeholder={placeholder}
        maxLength={maximo}
        rows={4}
        autoFocus={autoFocus}
        className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10"
      />
      <span className={`text-right text-xs ${colorContador}`}>
        {largo}/{maximo} · mínimo {minimo}
      </span>
    </label>
  );
}
