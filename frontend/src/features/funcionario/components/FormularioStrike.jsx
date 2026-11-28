import { useState } from "react";
import Modal from "../../../components/Modal";
import CampoAreaTexto from "../../../components/CampoAreaTexto";
import MensajeError from "../../../components/MensajeError";
import { ESTILO_BOTON_PELIGRO, ESTILO_BOTON_SECUNDARIO } from "../../../components/estilosBotones";
import { asignarStrikeService } from "../../../services/alumno.services";

// Asignar un strike: el motivo lo ve el alumno. Si es el tercero, se avisa antes que la cuenta se bloqueará
export default function FormularioStrike({ alumno, onAsignado, onCerrar }) {
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const esTercero = alumno._count.strikesRecibidos === 2;

  let nombre = alumno.correo;
  if (alumno.nombre) nombre = `${alumno.nombre} ${alumno.apellidos}`;

  const asignar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const respuesta = await asignarStrikeService(alumno.usuarioId, motivo);
      onAsignado(respuesta.data);
    } catch (errorAsignar) {
      setError(errorAsignar);
      setEnviando(false);
    }
  };

  return (
    <Modal
      titulo={`Asignar strike a ${nombre}`}
      descripcion="El alumno verá el motivo. Un strike no se puede editar ni eliminar."
      onCerrar={onCerrar}
    >
      <form onSubmit={asignar} className="space-y-4">
        {esTercero && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Este será su <strong>tercer strike</strong>: la cuenta se bloqueará de inmediato, se cerrará su sesión y sus
            avisos pendientes quedarán inactivos hasta que Rectoría la desbloquee.
          </p>
        )}

        <CampoAreaTexto
          etiqueta="Motivo"
          valor={motivo}
          onCambiar={setMotivo}
          minimo={20}
          maximo={500}
          placeholder="Ej: intentó retirar una mochila que no le pertenecía; no pudo describir su contenido."
          autoFocus
        />

        <MensajeError error={error} />

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCerrar} className={ESTILO_BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={ESTILO_BOTON_PELIGRO}>
            {enviando ? "Asignando..." : "Asignar strike"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
