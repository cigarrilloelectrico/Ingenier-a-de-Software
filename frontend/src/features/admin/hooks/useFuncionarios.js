import { useEffect, useState } from "react";
import { obtenerFuncionariosService } from "../services/funcionario.services";

// Trae todos los funcionarios; la búsqueda se hace en la pantalla, sobre esta lista
export function useFuncionarios() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [recarga, setRecarga] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Carga al abrir la pantalla y cada vez que se pide recargar
  useEffect(() => {
    const fetchFuncionarios = async () => {
      try {
        const respuesta = await obtenerFuncionariosService();
        setFuncionarios(respuesta.data || []);
        setError(null);
      } catch (errorCarga) {
        setError(errorCarga.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFuncionarios();
  }, [recarga]);

  // Después de una acción (agregar, desactivar...) la tabla se actualiza sin mostrar "Cargando"
  const recargar = () => {
    setRecarga(recarga + 1);
  };

  return { funcionarios, loading, error, recargar };
}
