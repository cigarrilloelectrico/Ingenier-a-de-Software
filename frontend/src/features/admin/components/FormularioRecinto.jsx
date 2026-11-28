import { useState } from "react";
import Modal from "../../../components/Modal";
import CampoTexto from "../../../components/CampoTexto";
import MensajeError from "../../../components/MensajeError";
import SelectorUbicacion from "../../../components/SelectorUbicacion";
import { ESTILO_BOTON_PRIMARIO, ESTILO_BOTON_SECUNDARIO } from "../../../components/estilosBotones";
import { crearRecintoService, actualizarRecintoService } from "../services/recinto.services";

// Formulario para crear o editar un recinto. Si recibe "recinto" es edición; si no, creación
export default function FormularioRecinto({ recinto, recintos, onGuardado, onCerrar }) {
  const esEdicion = Boolean(recinto);

  // Pines de guía en el mapa: todos los recintos menos el que se está editando (ese es el marcador que se mueve)
  const [otrosRecintos] = useState(() =>
    recintos.filter((otro) => !esEdicion || otro.recintoId !== recinto.recintoId)
  );

  // Al editar se parte con los datos actuales
  const [datos, setDatos] = useState({
    nombre: esEdicion ? recinto.nombre : "",
    horarioAtencion: esEdicion ? recinto.horarioAtencion : "",
  });
  // Punto marcado en el mapa: { latitud, longitud }, o null si todavía no se marca
  const [ubicacion, setUbicacion] = useState(
    esEdicion ? { latitud: Number(recinto.latitud), longitud: Number(recinto.longitud) } : null
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  const cambiarDato = (nombre, valor) => {
    setDatos({ ...datos, [nombre]: valor });
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setError(null);

    // Si no marcó el mapa se manda sin coordenadas, para que el backend responda que son obligatorias
    let latitud;
    let longitud;
    if (ubicacion) {
      latitud = ubicacion.latitud;
      longitud = ubicacion.longitud;
    }

    const datosEnviar = { nombre: datos.nombre, latitud, longitud, horarioAtencion: datos.horarioAtencion };

    try {
      let respuesta;
      if (esEdicion) {
        respuesta = await actualizarRecintoService(recinto.recintoId, datosEnviar);
      } else {
        respuesta = await crearRecintoService(datosEnviar);
      }
      onGuardado(respuesta.data);
    } catch (errorGuardado) {
      setError(errorGuardado);
      setEnviando(false);
    }
  };

  let titulo = "Agregar recinto";
  let textoBoton = "Agregar recinto";
  if (esEdicion) {
    titulo = "Editar recinto";
    textoBoton = "Guardar cambios";
  }

  return (
    <Modal
      titulo={titulo}
      descripcion="Marca en el mapa dónde está el recinto."
      onCerrar={onCerrar}
    >
      <form onSubmit={guardar} className="space-y-4">
        <CampoTexto etiqueta="Nombre" valor={datos.nombre} onCambiar={(valor) => cambiarDato("nombre", valor)} autoComplete="off" autoFocus />
        <SelectorUbicacion ubicacion={ubicacion} onCambiar={setUbicacion} recintos={otrosRecintos} />
        <CampoTexto
          etiqueta="Horario de atención"
          valor={datos.horarioAtencion}
          onCambiar={(valor) => cambiarDato("horarioAtencion", valor)}
          placeholder="Lunes a viernes, 8:30 a 17:30"
          autoComplete="off"
        />

        <MensajeError error={error} />

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCerrar} className={ESTILO_BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={ESTILO_BOTON_PRIMARIO}>
            {enviando ? "Guardando..." : textoBoton}
          </button>
        </div>
      </form>
    </Modal>
  );
}
