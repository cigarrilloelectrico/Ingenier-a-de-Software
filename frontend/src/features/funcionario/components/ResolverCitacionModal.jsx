import { useState } from "react";
import Modal from "../../../components/Modal";
import CampoAreaTexto from "../../../components/CampoAreaTexto";
import MensajeError from "../../../components/MensajeError";
import { ESTILO_BOTON_PRIMARIO, ESTILO_BOTON_SECUNDARIO, ESTILO_BOTON_PELIGRO } from "../../../components/estilosBotones";
import { resolverCitacionService } from "../services/citacion.services";

const OPCIONES = [
  { valor: "entregado", texto: "Entregar objeto", estilo: ESTILO_BOTON_PRIMARIO },
  { valor: "no_acreditado", texto: "No acreditó ser el dueño", estilo: ESTILO_BOTON_PELIGRO },
  { valor: "no_corresponde", texto: "No era su objeto (sin mala intención)", estilo: ESTILO_BOTON_SECUNDARIO },
];

export default function ResolverCitacionModal({ citacion, onResuelto, onCerrar }) {
  const [resultado, setResultado] = useState(null);
  const [antecedentes, setAntecedentes] = useState("");
  const [motivoStrike, setMotivoStrike] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const confirmar = async () => {
    setEnviando(true);
    setError(null);
    try {
      const datos = { resultado, antecedentes };
      if (resultado === "no_acreditado") datos.motivoStrike = motivoStrike;

      await resolverCitacionService(citacion.citacionId, datos);
      onResuelto();
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  };

  const puedeEnviar =
    resultado &&
    antecedentes.trim().length > 0 &&
    (resultado !== "no_acreditado" || motivoStrike.trim().length >= 20);

  return (
    <Modal
      titulo={`Resolver citación — Aviso #${citacion.aviso.avisoId}`}
      descripcion={`${citacion.aviso.alumno.nombre} ${citacion.aviso.alumno.apellidos} se presentó por este objeto.`}
      onCerrar={onCerrar}
      anchoMaximo="max-w-lg"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2">
          {OPCIONES.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setResultado(opcion.valor)}
              className={`${opcion.estilo} w-full ${resultado === opcion.valor ? "" : "opacity-60"}`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>

        {resultado && (
          <CampoAreaTexto
            etiqueta="Qué se preguntó o constató en persona"
            valor={antecedentes}
            onCambiar={setAntecedentes}
            minimo={1}
            maximo={1000}
            placeholder="Ej: Describió el contenido interior y mostró una foto con el objeto."
            autoFocus
          />
        )}

        {resultado === "no_acreditado" && (
          <CampoAreaTexto
            etiqueta="Motivo del strike (lo verá el alumno)"
            valor={motivoStrike}
            onCambiar={setMotivoStrike}
            minimo={20}
            maximo={500}
            placeholder="Ej: No pudo describir ni acreditar ninguna característica particular del objeto."
          />
        )}

        <MensajeError error={error} />

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button type="button" onClick={onCerrar} disabled={enviando} className={ESTILO_BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="button" onClick={confirmar} disabled={!puedeEnviar || enviando} className={ESTILO_BOTON_PRIMARIO}>
            {enviando ? "Guardando..." : "Confirmar resolución"}
          </button>
        </div>
      </div>
    </Modal>
  );
}