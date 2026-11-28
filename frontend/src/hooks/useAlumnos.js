import { useEffect, useState } from "react";
import { obtenerAlumnosService } from "../services/alumno.services";

// Trae todos los alumnos; la búsqueda se hace en la pantalla, sobre esta lista.
// Lo usan las pantallas del funcionario y del administrador
export function useAlumnos() {
  const [alumnos, setAlumnos] = useState([]);
  const [recarga, setRecarga] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Carga al abrir la pantalla y cada vez que se pide recargar
  useEffect(() => {
    const fetchAlumnos = async () => {
      try {
        const respuesta = await obtenerAlumnosService();
        setAlumnos(respuesta.data || []);
        setError(null);
      } catch (errorCarga) {
        setError(errorCarga.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumnos();
  }, [recarga]);

  // Después de una acción (strike, desbloqueo) la tabla se actualiza sin mostrar "Cargando"
  const recargar = () => {
    setRecarga(recarga + 1);
  };

  return { alumnos, loading, error, recargar };
}
