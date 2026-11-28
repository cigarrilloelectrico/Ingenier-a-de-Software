import { useEffect, useState } from "react";
import { obtenerBitacoraService } from "../services/bitacora.services";

const REGISTROS_POR_PAGINA = 20;

export function useBitacora() {
  const [registros, setRegistros] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Vuelve a cargar cada vez que cambia la página
  useEffect(() => {
    const fetchBitacora = async () => {
      try {
        const res = await obtenerBitacoraService({ pagina });

        setRegistros(res.data || []);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBitacora();
  }, [pagina]);

  const paginaSiguiente = () => {
    setLoading(true);
    setPagina(pagina + 1);
  };

  const paginaAnterior = () => {
    setLoading(true);
    setPagina(pagina - 1);
  };

  // Si llegaron 20 registros puede haber otra página; si llegaron menos, esta es la última
  const hayPaginaSiguiente = registros.length === REGISTROS_POR_PAGINA;
  const hayPaginaAnterior = pagina > 1;

  return { registros, pagina, loading, error, paginaSiguiente, paginaAnterior, hayPaginaSiguiente, hayPaginaAnterior };
}
