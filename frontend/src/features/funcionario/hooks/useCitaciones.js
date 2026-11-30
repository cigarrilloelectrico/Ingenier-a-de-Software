import { useEffect, useState } from "react";
import { obtenerCitacionesVigentesService } from "../services/citacion.services";

export function useCitaciones() {
  const [intento, setIntento] = useState(0);
  const [ultimaRespuesta, setUltimaRespuesta] = useState(null);

  useEffect(() => {
    let cancelado = false;

    obtenerCitacionesVigentesService()
      .then((res) => {
        if (cancelado) return;
        setUltimaRespuesta({ intento, citaciones: res.data || [], error: null });
      })
      .catch((err) => {
        if (cancelado) return;
        setUltimaRespuesta({ intento, citaciones: [], error: err });
      });

    return () => {
      cancelado = true;
    };
  }, [intento]);

  const recargar = () => setIntento((n) => n + 1);
  const respuestaActual = ultimaRespuesta?.intento === intento ? ultimaRespuesta : null;
  const citaciones = respuestaActual?.citaciones || [];
  const error = respuestaActual?.error || null;
  const loading = respuestaActual === null;

  return { citaciones, loading, error, recargar };
}