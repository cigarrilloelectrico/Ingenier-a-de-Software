import { useEffect, useState } from "react";
import { obtenerTiposObjeto } from "../services/inventario.service";

// Catálogo de tipos de objeto para los selects; igual que useRecintos
export function useTiposObjeto() {
  const [tiposObjeto, setTiposObjeto] = useState([]);

  useEffect(() => {
    const fetchTiposObjeto = async () => {
      try {
        const res = await obtenerTiposObjeto();
        setTiposObjeto(res.data || []);
      } catch (err) {
        console.error("No se pudieron cargar los tipos de objeto:", err.message);
      }
    };

    fetchTiposObjeto();
  }, []);

  return { tiposObjeto };
}
