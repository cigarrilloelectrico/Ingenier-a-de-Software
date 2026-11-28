import { useEffect, useState } from "react";
import { obtenerRecintosAdminService } from "../services/recinto.services";

export function useRecintosAdmin() {
  const [recintos, setRecintos] = useState([]);
  const [recarga, setRecarga] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Carga al abrir la pantalla y cada vez que se pide recargar
  useEffect(() => {
    const fetchRecintos = async () => {
      try {
        const respuesta = await obtenerRecintosAdminService();
        setRecintos(respuesta.data || []);
        setError(null);
      } catch (errorCarga) {
        setError(errorCarga.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecintos();
  }, [recarga]);

  // Después de una acción (crear, editar, desactivar...) la tabla se actualiza sin mostrar "Cargando"
  const recargar = () => {
    setRecarga(recarga + 1);
  };

  return { recintos, loading, error, recargar };
}
