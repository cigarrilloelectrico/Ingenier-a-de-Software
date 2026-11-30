import { useId } from "react";

const COLORES_ESTANDAR = [
  "Negro",
  "Blanco",
  "Gris",
  "Plateado",
  "Rojo",
  "Azul",
  "Celeste",
  "Verde",
  "Amarillo",
  "Naranjo",
  "Morado",
  "Violeta",
  "Rosado",
  "Café",
  "Marrón",
  "Beige",
  "Dorado",
  "Burdeo",
  "Turquesa",
  "Lila",
  "Fucsia",
  "Cobre",
  "Transparente",
  "Multicolor",
];

const ESTILO_CAMPO =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10";

export default function CampoColor({
  etiqueta,
  valor,
  onCambiar,
  placeholder = "Selecciona o escribe un color",
  id,
  name = "color",
  required = false,
  maxLength = 40,
  className = ESTILO_CAMPO,
}) {
  const identificador = useId();
  const listaId = `${identificador}-colores`;

  return (
    <label htmlFor={id || identificador} className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{etiqueta}</span>
      <input
        id={id || identificador}
        name={name}
        type="text"
        list={listaId}
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        required={required}
        className={className}
      />
      <datalist id={listaId}>
        {COLORES_ESTANDAR.map((color) => (
          <option key={color} value={color} />
        ))}
      </datalist>
      <span className="text-xs font-normal text-slate-500">
        Puedes elegir un color sugerido o escribir una combinación.
      </span>
    </label>
  );
}
