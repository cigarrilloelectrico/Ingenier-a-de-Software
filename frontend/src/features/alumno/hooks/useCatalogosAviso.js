import { useEffect, useState } from "react";
import { obtenerCatalogosAvisoService } from "../services/aviso.services";

export function useCatalogosAviso() {
  const [recintos, setRecintos] = useState([]);
  const [tiposObjeto, setTiposObjeto] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fetchCatalogos = async () => {
      try {
        const res = await obtenerCatalogosAvisoService();
        setRecintos(res.data?.recintos || []);
        setTiposObjeto(res.data?.tiposObjeto || []);
      } catch (err) {
        console.error("No se pudieron cargar los catálogos:", err.message);
      } finally {
        setCargando(false);
      }
    };

    fetchCatalogos();
  }, []);

  return { recintos, tiposObjeto, cargando };
}