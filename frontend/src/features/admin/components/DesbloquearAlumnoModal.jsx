import { useState } from "react";
import Modal from "../../../components/Modal";
import CampoAreaTexto from "../../../components/CampoAreaTexto";
import MensajeError from "../../../components/MensajeError";
import { ESTILO_BOTON_PRIMARIO, ESTILO_BOTON_SECUNDARIO } from "../../../components/estilosBotones";
import { desbloquearAlumnoService } from "../../../services/alumno.services";

// Desbloqueo de una cuenta bloqueada por tres strikes: fundamento y confirmación explícita
export default function DesbloquearAlumnoModal({ alumno, onDesbloqueado, onCerrar }) {
  const [fundamento, setFundamento] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  let nombre = alumno.correo;
  if (alumno.nombre) nombre = `${alumno.nombre} ${alumno.apellidos}`;

  const desbloquear = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const respuesta = await desbloquearAlumnoService(alumno.usuarioId, fundamento);
      onDesbloqueado(respuesta.data);
    } catch (errorDesbloqueo) {
      setError(errorDesbloqueo);
      setEnviando(false);
    }
  };

  return (
    <Modal
      titulo={`Desbloquear la cuenta de ${nombre}`}
      descripcion="Sus strikes vuelven a cero (quedan en el historial) y sus avisos inactivos se publican de nuevo."
      onCerrar={onCerrar}
    >
      <form onSubmit={desbloquear} className="space-y-4">
        <CampoAreaTexto
          etiqueta="Fundamento"
          valor={fundamento}
          onCambiar={setFundamento}
          minimo={20}
          maximo={500}
          placeholder="Ej: el alumno presentó sus objeciones en Rectoría y acreditó que fue una confusión."
          autoFocus
        />

        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={confirmado}
            onChange={(evento) => setConfirmado(evento.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-600"
          />
          Confirmo que el alumno realizó la gestión presencial en Rectoría.
        </label>

        <MensajeError error={error} />

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCerrar} className={ESTILO_BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando || !confirmado} className={ESTILO_BOTON_PRIMARIO}>
            {enviando ? "Desbloqueando..." : "Desbloquear cuenta"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
