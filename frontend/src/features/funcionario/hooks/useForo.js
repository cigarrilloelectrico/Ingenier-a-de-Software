import { useEffect, useState } from "react";
import { obtenerForoService } from "../services/aviso.services";

const AVISOS_POR_PAGINA = 20;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

const FILTROS_INICIALES = {
  pagina: 1,
  recintoId: "",
  tipoObjetoId: "",
  estado: "Publicado",
  fechaDesde: "",
  fechaHasta: "",
  orden: "reciente",
};

export function useForo() {
  const [avisos, setAvisos] = useState([]);
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchForo = async () => {
      try {
        const params = {
          pagina: filtros.pagina,
          recintoId: filtros.recintoId || undefined,
          tipoObjetoId: filtros.tipoObjetoId || undefined,
          estado: filtros.estado || undefined,
          fechaDesde: filtros.fechaDesde || undefined,
          fechaHasta: filtros.fechaHasta || undefined,
          orden: filtros.orden,
        };

        const res = await obtenerForoService(params);
        const hoy = Date.now();
        const avisosConAntiguedad = (res.data || []).map((aviso) => ({
          ...aviso,
          antiguedadDias: Math.floor((hoy - new Date(aviso.createdAt)) / MS_POR_DIA),
        }));

        setAvisos(avisosConAntiguedad);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchForo();
  }, [filtros]);

  const cambiarFiltro = (nombre, valor) => {
    setLoading(true);
    setFiltros({ ...filtros, [nombre]: valor, pagina: 1 });
  };

  const limpiarFiltros = () => {
    const yaEstanLimpios = Object.keys(FILTROS_INICIALES).every(
      (nombre) => filtros[nombre] === FILTROS_INICIALES[nombre]
    );
    if (yaEstanLimpios) return;

    setLoading(true);
    setFiltros({ ...FILTROS_INICIALES });
  };

  const paginaSiguiente = () => {
    setLoading(true);
    setFiltros({ ...filtros, pagina: filtros.pagina + 1 });
  };

  const paginaAnterior = () => {
    setLoading(true);
    setFiltros({ ...filtros, pagina: filtros.pagina - 1 });
  };

  const hayPaginaSiguiente = avisos.length === AVISOS_POR_PAGINA;
  const hayPaginaAnterior = filtros.pagina > 1;

  return {
    avisos,
    filtros,
    loading,
    error,
    cambiarFiltro,
    limpiarFiltros,
    paginaSiguiente,
    paginaAnterior,
    hayPaginaSiguiente,
    hayPaginaAnterior,
  };
}