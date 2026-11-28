import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CENTRO_UBB, LIMITES_UBB, ESTILO_MAPA } from "../utils/mapaUbb";

// Mapa limitado a la UBB: el administrador hace clic para marcar el recinto y no escribe coordenadas
// "ubicacion" es { latitud, longitud } o null; onCambiar recibe la ubicación elegida con el clic
// "recintos" son los que ya existen: se muestran como pines con su nombre para guiarse
export default function SelectorUbicacion({ ubicacion, onCambiar, recintos = [] }) {
  const contenedorRef = useRef(null);
  const mapaRef = useRef(null);
  const marcadorRef = useRef(null);
  // Siempre apunta a la última función recibida: el clic se registra una sola vez y no debe usar una vieja
  const onCambiarRef = useRef(onCambiar);

  // El ref se actualiza en un efecto, no durante el render
  useEffect(() => {
    onCambiarRef.current = onCambiar;
  }, [onCambiar]);

  // Crear el mapa una sola vez
  useEffect(() => {
    const mapa = new maplibregl.Map({
      container: contenedorRef.current,
      style: ESTILO_MAPA,
      center: CENTRO_UBB,
      // Con este zoom se ven todos los recintos del campus al abrir el formulario
      zoom: 15.5,
      minZoom: 15,
      maxZoom: 19,
      maxBounds: LIMITES_UBB,
      // Atribución como botón "i": desplegada tapaba un tercio del mapa
      attributionControl: { compact: true },
    });
    mapaRef.current = mapa;

    mapa.on("click", (evento) => {
      onCambiarRef.current({ latitud: evento.lngLat.lat, longitud: evento.lngLat.lng });
    });

    return () => {
      mapa.remove();
      mapaRef.current = null;
      marcadorRef.current = null;
    };
  }, []);

  // Pines de los recintos que ya existen; los inactivos van en gris
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa) return;

    const pines = recintos.map((recinto) => {
      const colorPunto = recinto.estado === "Activo" ? "bg-blue-900" : "bg-slate-400";

      // El punto marca la ubicación exacta y el nombre va a su derecha
      const elemento = document.createElement("div");
      elemento.className = `relative h-3.5 w-3.5 rounded-full ring-2 ring-white shadow ${colorPunto}`;
      const nombre = document.createElement("span");
      nombre.className =
        "pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 shadow";
      nombre.textContent = recinto.nombre;
      elemento.appendChild(nombre);

      return new maplibregl.Marker({ element: elemento })
        .setLngLat([Number(recinto.longitud), Number(recinto.latitud)])
        .addTo(mapa);
    });

    return () => {
      pines.forEach((pin) => pin.remove());
    };
  }, [recintos]);

  // Mover o crear el marcador cada vez que cambia la ubicación
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa || !ubicacion) return;

    const posicion = [ubicacion.longitud, ubicacion.latitud];
    if (marcadorRef.current) {
      marcadorRef.current.setLngLat(posicion);
    } else {
      marcadorRef.current = new maplibregl.Marker().setLngLat(posicion).addTo(mapa);
    }
  }, [ubicacion]);

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ubicación en el mapa</span>
      <div ref={contenedorRef} className="h-64 w-full overflow-hidden rounded-lg border border-slate-200" />
      <p className="text-xs text-slate-500">
        {ubicacion ? "Haz clic en otro punto para moverla." : "Haz clic en el mapa para marcar el recinto."}
      </p>
    </div>
  );
}
