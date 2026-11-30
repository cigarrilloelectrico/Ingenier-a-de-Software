// Círculo con las iniciales de una persona: "Carlos González" → "CG"; sin nombre, la primera letra del correo.
// El color sale del nombre, así cada persona tiene siempre el mismo y se distinguen en una tabla
const COLORES = [
  "bg-sky-100 text-sky-800",
  "bg-indigo-100 text-indigo-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-800",
  "bg-violet-100 text-violet-800",
];

function iniciales(persona) {
  if (!persona.nombre) return persona.correo.charAt(0).toUpperCase();

  let texto = persona.nombre.charAt(0);
  if (persona.apellidos) texto = texto + persona.apellidos.charAt(0);
  return texto.toUpperCase();
}

function colorPorNombre(texto) {
  let suma = 0;
  for (const letra of texto) suma = suma + letra.charCodeAt(0);
  return COLORES[suma % COLORES.length];
}

// "colores" permite fijar el color (ej: la barra lateral usa celeste sobre azul)
export default function Avatar({ persona, tamano = "h-9 w-9 text-sm", colores }) {
  const color = colores || colorPorNombre(persona.correo);

  if (persona.fotoUrl) {
    return (
      <img
        src={persona.fotoUrl}
        alt=""
        aria-hidden="true"
        className={`shrink-0 rounded-full object-cover ${tamano}`}
      />
    );
  }

  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full font-bold ${tamano} ${color}`}>
      {iniciales(persona)}
    </span>
  );
}
