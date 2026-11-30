// Cálculo puro del puntaje de coincidencia (sin base de datos), para poder probar

export const MAX_CANDIDATOS = 20;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const RADIO_TIERRA_METROS = 6371000;

const PESOS = { tipo: 40, ubicacion: 20, senas: 20, fecha: 10, color: 10 };

const FORMAS_COLOR = new Map([
  ...["negro", "negra", "negros", "negras"].map((forma) => [forma, "negro"]),
  ...["blanco", "blanca", "blancos", "blancas"].map((forma) => [forma, "blanco"]),
  ...["gris", "grises"].map((forma) => [forma, "gris"]),
  ...["plateado", "plateada", "plateados", "plateadas"].map((forma) => [forma, "plateado"]),
  ...["rojo", "roja", "rojos", "rojas"].map((forma) => [forma, "rojo"]),
  ...["azul", "azules"].map((forma) => [forma, "azul"]),
  ...["celeste", "celestes"].map((forma) => [forma, "celeste"]),
  ...["verde", "verdes"].map((forma) => [forma, "verde"]),
  ...["amarillo", "amarilla", "amarillos", "amarillas"].map((forma) => [forma, "amarillo"]),
  ...["naranjo", "naranja", "naranjos", "naranjas"].map((forma) => [forma, "naranjo"]),
  ...["morado", "morada", "morados", "moradas"].map((forma) => [forma, "morado"]),
  ...["violeta", "violetas"].map((forma) => [forma, "violeta"]),
  ...["rosado", "rosada", "rosados", "rosadas", "rosa"].map((forma) => [forma, "rosado"]),
  ...["cafe", "cafes"].map((forma) => [forma, "cafe"]),
  ...["marron", "marrones"].map((forma) => [forma, "marron"]),
  ...["beige", "beiges"].map((forma) => [forma, "beige"]),
  ...["dorado", "dorada", "dorados", "doradas"].map((forma) => [forma, "dorado"]),
  ...["burdeo", "burdeos"].map((forma) => [forma, "burdeo"]),
  ...["turquesa", "turquesas"].map((forma) => [forma, "turquesa"]),
  ...["lila", "lilas"].map((forma) => [forma, "lila"]),
  ...["fucsia", "fucsias"].map((forma) => [forma, "fucsia"]),
  ...["cobre", "cobres"].map((forma) => [forma, "cobre"]),
  ...["transparente", "transparentes"].map((forma) => [forma, "transparente"]),
  ...["multicolor", "multicolores"].map((forma) => [forma, "multicolor"]),
]);

export const normalizarColor = (color) =>
  (color || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((palabra) => FORMAS_COLOR.get(palabra) || palabra)
    .join(" ");

// Sin señas parecidas el máximo es 80
const UMBRAL_ALTA = 85;
const UMBRAL_MEDIA = 50;

// Ubicación
// Fórmula de Haversine.
export const distanciaMetros = (a, b) => {
  const radianes = (grados) => (grados * Math.PI) / 180;
  const dLat = radianes(b.latitud - a.latitud);
  const dLon = radianes(b.longitud - a.longitud);

  const senoLatMedio =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radianes(a.latitud)) * Math.cos(radianes(b.latitud)) * Math.sin(dLon / 2) ** 2;

  return 2 * RADIO_TIERRA_METROS * Math.asin(Math.sqrt(senoLatMedio));
};

// Puntaje de ubicación decae con la distancia entre el recinto
export const calcularPuntajeUbicacion = (metros) => {
  if (metros <= 5) return { puntos: 20, detalle: "Mismo recinto" };
  if (metros <= 150) return { puntos: 14, detalle: `A ${Math.round(metros)} m, recinto cercano` };
  if (metros <= 400) return { puntos: 7, detalle: `A ${Math.round(metros)} m, mismo sector del campus` };

  return { puntos: 0, detalle: `A ${Math.round(metros)} m, recinto lejano` };
};

// Señas (texto)
const FORMAS_PLURALES = new Map([
  ["telefonos", "telefono"],
  ["celulares", "celular"],
  ["moviles", "movil"],
  ["smartphones", "smartphone"],
  ["mochilas", "mochila"],
  ["bolsos", "bolso"],
  ["maletines", "maletin"],
  ["audifonos", "audifono"],
  ["auriculares", "auricular"],
  ["billeteras", "billetera"],
  ["carteras", "cartera"],
  ["monederos", "monedero"],
  ["cuadernos", "cuaderno"],
  ["libretas", "libreta"],
  ["apuntes", "apunte"],
  ["notebooks", "notebook"],
  ["laptops", "laptop"],
  ["portatiles", "portatil"],
  ["computadores", "computador"],
  ["lentes", "lente"],
  ["anteojos", "anteojo"],
  ["gafas", "gafa"],
  ["sombrillas", "sombrilla"],
  ["chaquetas", "chaqueta"],
  ["casacas", "casaca"],
  ["carnets", "carnet"],
  ["credenciales", "credencial"],
]);

// Grupos de sinónimos del dominio
const GRUPOS_SINONIMOS = [
  ["telefono", "celular", "movil", "smartphone"],
  ["mochila", "bolso", "maletin"],
  ["audifono", "auricular"],
  ["billetera", "cartera", "monedero"],
  ["cuaderno", "libreta", "apunte"],
  ["notebook", "laptop", "portatil", "computador"],
  ["lente", "anteojo", "gafa"],
  ["paraguas", "sombrilla"],
  ["chaqueta", "casaca"],
  ["carnet", "credencial"],
];

// Mapa de sinónimos para normalizar palabras a su forma canónica
const SINONIMO_DE = new Map(
  GRUPOS_SINONIMOS.flatMap(([canonico, ...resto]) => resto.map((palabra) => [palabra, canonico]))
);

// Normaliza una palabra a su forma canónica
const normalizarSinonimo = (palabraRaiz) => SINONIMO_DE.get(palabraRaiz) || palabraRaiz;


// Palabras que no ayudan a distinguir un objeto de otro
const PALABRAS_VACIAS = new Set([
  "los", "las", "una", "unos", "unas", "del", "con", "sin", "por", "para", "que", "como",
  "pero", "muy", "mas", "sus", "mis", "tiene", "tenia", "esta", "este", "esto", "ese",
  "esa", "eso", "hay", "era", "son", "fue", "han", "ser", "hacia", "desde", "sobre",
  "entre", "cuando", "donde", "tambien", "solo", "algo", "todo", "toda",
  "perdi", "perdido", "perdida", "perdimos", "encontre", "encontrado", "encontrada",
  "objeto", "dejado", "olvide", "olvidado",
]);

/**
 * Convierte una descripción en palabras significativas
 * @param {string|null|undefined} texto
 * @returns {Map<string, string>}
 */
export const extraerPalabras = (texto) => {
  const palabras = new Map();
  if (!texto) return palabras;

  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((p) => (p.length >= 3 || /\d/.test(p)) && !PALABRAS_VACIAS.has(p))
    .forEach((p) => palabras.set(normalizarSinonimo(FORMAS_PLURALES.get(p) || p), p));

  return palabras;
};

// Similitud de Dice
export const compararSenas = (textoObjeto, textoAviso) => {
  const a = extraerPalabras(textoObjeto);
  const b = extraerPalabras(textoAviso);

  if (a.size === 0 || b.size === 0) return { similitud: 0, palabrasEnComun: [] };

  const palabrasEnComun = [...a].filter(([r]) => b.has(r)).map(([, original]) => original);
  return {
    similitud: (2 * palabrasEnComun.length) / (a.size + b.size),
    palabrasEnComun,
  };
};

// Fecha y nivel
export const calcularPuntajeFecha = (fechaHallazgo, fechaPerdida) => {
  const difDias = Math.floor(
    Math.abs(new Date(fechaHallazgo) - new Date(fechaPerdida)) / MS_POR_DIA
  );

  if (difDias === 0) return { puntos: 10, coincide: true, detalle: "Mismo día" };
  if (difDias <= 3) return { puntos: 8, coincide: true, detalle: `Diferencia de ${difDias} día(s)` };
  if (difDias <= 7) return { puntos: 5, coincide: true, detalle: `Diferencia de ${difDias} días` };

  return { puntos: 0, coincide: false, detalle: "Más de una semana de diferencia" };
};

export const nivelDe = (score) => {
  if (score >= UMBRAL_ALTA) return "ALTA";
  if (score >= UMBRAL_MEDIA) return "MEDIA";
  return "BAJA";
};

// Puntaje total
/**
 * @param {{tipoObjetoId:number, color:string, descripcion:string, fechaRecepcion:Date, recintoHallazgo:{latitud:number,longitud:number}}} objeto
 * @param {{tipoObjetoId:number, color:string, descripcion:string, fechaPerdida:Date, recinto:{latitud:number,longitud:number}}} aviso
 */
const calcularPuntaje = (objeto, aviso) => {
  const coincideTipo = aviso.tipoObjetoId === objeto.tipoObjetoId;
  const puntosTipo = coincideTipo ? PESOS.tipo : 0;

  const metros = distanciaMetros(objeto.recintoHallazgo, aviso.recinto);
  const resUbicacion = calcularPuntajeUbicacion(metros);

  const coincideColor = normalizarColor(aviso.color) === normalizarColor(objeto.color);
  const puntosColor = coincideColor ? PESOS.color : 0;

  const senas = compararSenas(objeto.descripcion, aviso.descripcion);
  const puntosSenas = Math.round(senas.similitud * PESOS.senas);

  const resFecha = calcularPuntajeFecha(objeto.fechaRecepcion, aviso.fechaPerdida);

  const scoreTotal = puntosTipo + resUbicacion.puntos + puntosColor + puntosSenas + resFecha.puntos;

  return {
    scoreTotal,
    nivelCoincidencia: nivelDe(scoreTotal),
    desglose: {
      tipo: { puntos: puntosTipo, maxPuntos: PESOS.tipo, coincide: coincideTipo },
      ubicacion: {
        puntos: resUbicacion.puntos,
        maxPuntos: PESOS.ubicacion,
        coincide: resUbicacion.puntos === PESOS.ubicacion,
        distanciaMetros: Math.round(metros),
        detalle: resUbicacion.detalle,
      },
      senas: {
        puntos: puntosSenas,
        maxPuntos: PESOS.senas,
        coincide: senas.palabrasEnComun.length > 0,
        similitud: Number(senas.similitud.toFixed(2)),
        palabrasEnComun: senas.palabrasEnComun,
      },
      color: { puntos: puntosColor, maxPuntos: PESOS.color, coincide: coincideColor },
      fecha: { puntos: resFecha.puntos, maxPuntos: PESOS.fecha, coincide: resFecha.coincide, detalle: resFecha.detalle },
    },
  };
};

// Puntúa un aviso frente a un objeto
export const puntuarAviso = (objeto, aviso) => {
  const { scoreTotal, nivelCoincidencia, desglose } = calcularPuntaje(objeto, aviso);

  return {
    avisoId: aviso.avisoId,
    aviso_id: aviso.avisoId,
    scoreTotal,
    porcentaje_match: scoreTotal,
    detalles: {
      id: aviso.avisoId,
      id_tipo_objeto: aviso.tipoObjetoId,
      color: aviso.color,
      descripcion: aviso.descripcion,
      fecha_perdida: aviso.fechaPerdida,
      estado: aviso.estado.toLowerCase(),
    },
    nivelCoincidencia,
    desglose,
  };
};

// Puntúa un objeto frente a un aviso: el mismo cálculo
export const puntuarObjeto = (aviso, objeto) => {
  const { scoreTotal, nivelCoincidencia, desglose } = calcularPuntaje(objeto, aviso);

  return {
    objetoId: objeto.objetoId,
    objeto_id: objeto.objetoId,
    scoreTotal,
    porcentaje_match: scoreTotal,
    detalles: {
      id: objeto.objetoId,
      id_tipo_objeto: objeto.tipoObjetoId,
      color: objeto.color,
      descripcion: objeto.descripcion,
      fecha_recepcion: objeto.fechaRecepcion,
      estado: objeto.estado.toLowerCase(),
    },
    nivelCoincidencia,
    desglose,
  };
};