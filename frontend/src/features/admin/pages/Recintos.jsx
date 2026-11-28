import { useState } from "react";
import { useRecintosAdmin } from "../hooks/useRecintosAdmin";
import TablaRecintos from "../components/TablaRecintos";
import FormularioRecinto from "../components/FormularioRecinto";
import ModalConfirmacion from "../../../components/ModalConfirmacion";
import { ESTILO_BOTON_PRIMARIO } from "../../../components/estilosBotones";
import { desactivarRecintoService, reactivarRecintoService } from "../services/recinto.services";
import Toast from "../../../components/Toast";

// Recintos del campus del administrador: crear, editar, desactivar y reactivar
export default function Recintos() {
  const { recintos, loading, error, recargar } = useRecintosAdmin();
  // Modal abierto: { tipo: "formulario" | "desactivar", recinto }; en "formulario" sin recinto es crear
  const [modal, setModal] = useState(null);
  // Resultado de la última acción: { tipo: "exito" | "error", texto }
  const [aviso, setAviso] = useState(null);

  const cerrarModal = () => setModal(null);

  // Cierra el modal, avisa qué pasó y actualiza la tabla
  const terminarAccion = (texto) => {
    setModal(null);
    setAviso({ tipo: "exito", texto });
    recargar();
  };

  const recintoGuardado = (recinto) => {
    if (modal.recinto) {
      terminarAccion(`Se actualizó el recinto ${recinto.nombre}.`);
    } else {
      terminarAccion(`Se agregó el recinto ${recinto.nombre}.`);
    }
  };

  // Si falla (ej: tiene objetos en custodia), ModalConfirmacion muestra el error y queda abierto
  const desactivar = async () => {
    const recinto = modal.recinto;
    await desactivarRecintoService(recinto.recintoId);
    terminarAccion(`Se desactivó el recinto ${recinto.nombre}.`);
  };

  // Reactivar no pide confirmación: no deja a nadie sin servicio
  const reactivar = async (recinto) => {
    try {
      await reactivarRecintoService(recinto.recintoId);
      terminarAccion(`Se reactivó el recinto ${recinto.nombre}.`);
    } catch (errorReactivar) {
      setAviso({ tipo: "error", texto: errorReactivar.message });
    }
  };

  const textoCantidad = recintos.length === 1 ? "1 recinto" : `${recintos.length} recintos`;

  return (
    <div>
      {/* Encabezado */}
      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Recintos</h1>
            <p className="text-sm text-slate-500">Puntos del campus donde se reciben y entregan objetos</p>
          </div>
          <button type="button" onClick={() => setModal({ tipo: "formulario" })} className={ESTILO_BOTON_PRIMARIO}>
            Agregar recinto
          </button>
        </div>
      </header>

      <main className="space-y-6 px-6 py-6">
        {/* Resultado de la última acción, como notificación arriba a la derecha */}
        <Toast aviso={aviso} onCerrar={() => setAviso(null)} />

        {/* Error del backend (ej: sesión expirada) */}
        {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        {/* Cargando */}
        {loading && <p className="p-8 text-center text-slate-500">Cargando recintos...</p>}

        {/* Sin recintos */}
        {!loading && !error && recintos.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm ring-1 ring-slate-200">
            Todavía no hay recintos. Agrega el primero.
          </p>
        )}

        {/* Tabla */}
        {!loading && recintos.length > 0 && (
          <section className="space-y-2">
            <p className="text-sm text-slate-500">{textoCantidad}</p>
            <TablaRecintos
              recintos={recintos}
              onEditar={(recinto) => setModal({ tipo: "formulario", recinto })}
              onDesactivar={(recinto) => setModal({ tipo: "desactivar", recinto })}
              onReactivar={reactivar}
            />
          </section>
        )}
      </main>

      {/* Modales */}
      {modal?.tipo === "formulario" && (
        <FormularioRecinto recinto={modal.recinto} recintos={recintos} onGuardado={recintoGuardado} onCerrar={cerrarModal} />
      )}
      {modal?.tipo === "desactivar" && (
        <ModalConfirmacion
          titulo={`¿Desactivar el recinto ${modal.recinto.nombre}?`}
          mensaje="Dejará de aparecer en los formularios y en el mapa. Solo se puede desactivar si no tiene objetos en custodia ni funcionarios asignados. Puedes reactivarlo cuando quieras."
          textoConfirmar="Desactivar"
          peligro
          onConfirmar={desactivar}
          onCerrar={cerrarModal}
        />
      )}
    </div>
  );
}
