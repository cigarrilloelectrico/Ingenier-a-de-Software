import { useState } from "react";
import Modal from "../../../components/Modal";
import MensajeError from "../../../components/MensajeError";
import { ESTILO_BOTON_PRIMARIO, ESTILO_BOTON_SECUNDARIO } from "../../../components/estilosBotones";
import { crearCitacionService } from "../services/citacion.services";

export default function CitarModal({ avisoId, objetoId, onCitado, onCerrar }) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const confirmar = async () => {
    setEnviando(true);
    setError(null);
    try {
      await crearCitacionService(avisoId, objetoId);
      onCitado();
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  };

  return (
    <Modal
      titulo="Citar al alumno"
      descripcion="Se le indicará dónde y cuándo presentarse. El objeto queda reservado mientras la citación esté vigente."
      onCerrar={onCerrar}
    >
      <div className="space-y-4">
        <MensajeError error={error} />
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onCerrar} disabled={enviando} className={ESTILO_BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="button" onClick={confirmar} disabled={enviando} className={ESTILO_BOTON_PRIMARIO}>
            {enviando ? "Citando..." : "Confirmar citación"}
          </button>
        </div>
      </div>
    </Modal>
  );
}