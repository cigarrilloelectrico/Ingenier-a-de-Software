import { useEffect, useState } from "react";
import { obtenerCoincidenciasService, obtenerCoincidenciasDesdeAvisoService } from "../services/match.services";

const SERVICIO_POR_MODO = {
  objeto: obtenerCoincidenciasService,
  aviso: obtenerCoincidenciasDesdeAvisoService,
};

export function useCoincidencias(modo, idInicial) {
  const [targetId, setTargetId] = useState(idInicial);
  const [intento, setIntento] = useState(0);
  const [ultimaRespuesta, setUltimaRespuesta] = useState(null);
  const claveConsulta = `${modo}:${targetId}:${intento}`;

  useEffect(() => {
    if (!targetId) return undefined;

    let cancelado = false;

    SERVICIO_POR_MODO[modo](targetId)
      .then((res) => {
        if (cancelado) return;
        setUltimaRespuesta({ claveConsulta, resultado: res, error: null });
      })
      .catch((err) => {
        if (cancelado) return;
        setUltimaRespuesta({
          claveConsulta,
          resultado: null,
          error: { mensaje: err.message, status: err.status },
        });
      });

    return () => {
      cancelado = true;
    };
  }, [modo, targetId, intento, claveConsulta]);

  const buscar = (id) => {
    setTargetId(id);
    setIntento((n) => n + 1);
  };

  const consultaActual = ultimaRespuesta?.claveConsulta === claveConsulta ? ultimaRespuesta : null;

  const resultado = consultaActual?.resultado ?? null;
  const error = consultaActual?.error ?? null;
  const loading = targetId !== null && consultaActual === null;

  return { resultado, loading, error, buscar };
}