import { useEffect, useState } from "react";
import { obtenerCatalogosAvisoService } from "../services/aviso.services";

export function useCatalogosAviso() {
  const [recintos, setRecintos] = useState([]);
  const [tiposObjeto, setTiposObjeto] = useState([]);
  const [carreras, setCarreras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCatalogos = async () => {
      try {
        const res = await obtenerCatalogosAvisoService();
        setRecintos(res.data?.recintos || []);
        setTiposObjeto(res.data?.tiposObjeto || []);
        setCarreras(res.data?.carreras || []);
      } catch (err) {
        console.error("No se pudieron cargar los catálogos:", err.message);
        setError(err);
      } finally {
        setCargando(false);
      }
    };

    fetchCatalogos();
  }, []);

  return { recintos, tiposObjeto, carreras, cargando, error };
}