import { useState } from "react";
import { useAlumnos } from "../../../hooks/useAlumnos";
import ListadoAlumnos from "../../../components/ListadoAlumnos";
import FormularioStrike from "../components/FormularioStrike";
import { ESTILO_ACCION_TABLA } from "../../../components/estilosBotones";

// Alumnos para el funcionario: consulta su historial y les asigna strikes
export default function Alumnos() {
  const { alumnos, loading, error, recargar } = useAlumnos();
  // Alumno al que se le está asignando un strike
  const [alumnoStrike, setAlumnoStrike] = useState(null);
  // Resultado de la última acción: { tipo: "exito" | "error", texto }
  const [aviso, setAviso] = useState(null);

  const strikeAsignado = (resultado) => {
    let nombre = alumnoStrike.correo;
    if (alumnoStrike.nombre) nombre = `${alumnoStrike.nombre} ${alumnoStrike.apellidos}`;

    let texto = `Se asignó el strike a ${nombre} (${resultado.strikesVigentes} de 3).`;
    if (resultado.bloqueado) texto = `Se asignó el tercer strike a ${nombre}: su cuenta quedó bloqueada.`;

    setAlumnoStrike(null);
    setAviso({ tipo: "exito", texto });
    recargar();
  };

  // Un alumno bloqueado ya no recibe strikes: solo Rectoría puede desbloquearlo
  const accion = (alumno) => {
    if (alumno.estado === "Bloqueado") return null;

    return (
      <button
        type="button"
        onClick={() => setAlumnoStrike(alumno)}
        className={`${ESTILO_ACCION_TABLA} text-red-700 hover:bg-red-50`}
      >
        Asignar strike
      </button>
    );
  };

  return (
    <>
      <ListadoAlumnos
        descripcion="Consulta el historial de un alumno y asigna strikes ante un intento de fraude"
        alumnos={alumnos}
        loading={loading}
        error={error}
        accion={accion}
        aviso={aviso}
        onCerrarAviso={() => setAviso(null)}
      />
      {alumnoStrike && (
        <FormularioStrike alumno={alumnoStrike} onAsignado={strikeAsignado} onCerrar={() => setAlumnoStrike(null)} />
      )}
    </>
  );
}
