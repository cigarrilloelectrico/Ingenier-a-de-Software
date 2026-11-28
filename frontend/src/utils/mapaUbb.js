// Configuración del mapa del campus Concepción de la UBB (Av. Collao 1202); la usa el selector de ubicación de recintos
import { setWorkerUrl } from "maplibre-gl";
import urlWorkerMapa from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

// MapLibre carga las teselas en un worker aparte. Por defecto lo busca junto a su propio archivo,
// pero Vite mueve la librería a otra carpeta y no lo encuentra: sin esto el mapa queda gris, vacío.
// Va aquí porque ningún mapa se puede crear sin importar este archivo
setWorkerUrl(urlWorkerMapa);

// Centro del campus, entre Gantes y el Casino, en formato [longitud, latitud]
export const CENTRO_UBB = [-73.0125, -36.8222];

// Esquinas del campus: [suroeste, noreste]; el mapa no sale de aquí
export const LIMITES_UBB = [
  [-73.02, -36.827],
  [-73.006, -36.816],
];

// Mapa de OpenStreetMap en imágenes, pasado a gris claro para que se parezca al de Pegaly.
// No se usan las teselas vectoriales de OpenFreeMap (las de Pegaly) porque los Shields de Brave bloquean
// esas peticiones y el mapa queda vacío; CARTO tampoco sirve porque ahora pide clave de API
export const ESTILO_MAPA = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap",
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster",
      source: "osm",
      // Sin color, más claro y con menos contraste: calles y edificios quedan en grises suaves
      paint: {
        "raster-saturation": -1,
        "raster-brightness-min": 0.25,
        "raster-contrast": -0.25,
      },
    },
  ],
};
