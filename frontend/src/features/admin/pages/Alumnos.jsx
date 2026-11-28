import { useState } from "react";
import { useAlumnos } from "../../../hooks/useAlumnos";
import ListadoAlumnos from "../../../components/ListadoAlumnos";
import DesbloquearAlumnoModal from "../components/DesbloquearAlumnoModal";
import { ESTILO_ACCION_TABLA } from "../../../components/estilosBotones";

// Alumnos para el administrador: consulta su ficha y desbloquea cuentas. No asigna strikes
export default function Alumnos() {
  const { alumnos, loading, error, recargar } = useAlumnos();
  // Alumno cuya cuenta se está desbloqueando
  const [alumnoDesbloqueo, setAlumnoDesbloqueo] = useState(null);
  // Resultado de la última acción: { tipo: "exito" | "error", texto }
  const [aviso, setAviso] = useState(null);

  const alumnoDesbloqueado = (alumno) => {
    let nombre = alumno.correo;
    if (alumno.nombre) nombre = `${alumno.nombre} ${alumno.apellidos}`;

    setAlumnoDesbloqueo(null);
    setAviso({ tipo: "exito", texto: `Se desbloqueó la cuenta de ${nombre}.` });
    recargar();
  };

  // Solo las cuentas bloqueadas se pueden desbloquear
  const accion = (alumno) => {
    if (alumno.estado !== "Bloqueado") return null;

    return (
      <button
        type="button"
        onClick={() => setAlumnoDesbloqueo(alumno)}
        className={`${ESTILO_ACCION_TABLA} text-green-800 hover:bg-green-50`}
      >
        Desbloquear
      </button>
    );
  };

  return (
    <>
      <ListadoAlumnos
        descripcion="Ficha de cada alumno y desbloqueo de cuentas bloqueadas por tres strikes"
        alumnos={alumnos}
        loading={loading}
        error={error}
        accion={accion}
        aviso={aviso}
        onCerrarAviso={() => setAviso(null)}
      />
      {alumnoDesbloqueo && (
        <DesbloquearAlumnoModal
          alumno={alumnoDesbloqueo}
          onDesbloqueado={alumnoDesbloqueado}
          onCerrar={() => setAlumnoDesbloqueo(null)}
        />
      )}
    </>
  );
}
