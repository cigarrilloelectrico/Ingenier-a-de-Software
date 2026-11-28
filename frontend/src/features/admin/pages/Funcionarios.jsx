import { useState } from "react";
import { useFuncionarios } from "../hooks/useFuncionarios";
import { useRecintos } from "../../../hooks/useRecintos";
import TablaFuncionarios from "../components/TablaFuncionarios";
import FormularioFuncionario from "../components/FormularioFuncionario";
import CambiarRecintoModal from "../components/CambiarRecintoModal";
import ModalConfirmacion from "../../../components/ModalConfirmacion";
import { ESTILO_BOTON_PRIMARIO } from "../../../components/estilosBotones";
import { desactivarFuncionarioService, reactivarFuncionarioService } from "../services/funcionario.services";
import { coincideBusqueda } from "../../../utils/busqueda";
import Toast from "../../../components/Toast";

function nombreCompleto(funcionario) {
  return `${funcionario.nombre} ${funcionario.apellidos}`;
}

function coincide(funcionario, busqueda) {
  const datos = [funcionario.nombre, funcionario.apellidos, funcionario.rut, funcionario.correo, funcionario.recinto?.nombre];
  return coincideBusqueda(datos, busqueda);
}

// Padrón de funcionarios del administrador (RF35 a RF38)
export default function Funcionarios() {
  const { funcionarios, loading, error, recargar } = useFuncionarios();
  const [busqueda, setBusqueda] = useState("");
  const { recintos } = useRecintos();
  // Modal abierto: { tipo: "agregar" | "recinto" | "desactivar", funcionario }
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

  const funcionarioAgregado = (funcionario) => {
    terminarAccion(`Se agregó a ${nombreCompleto(funcionario)}. Su contraseña temporal se envió a ${funcionario.correo}.`);
  };

  const recintoCambiado = (funcionario) => {
    terminarAccion(`${nombreCompleto(funcionario)} ahora está en ${funcionario.recinto.nombre}.`);
  };

  // Si falla, ModalConfirmacion muestra el error y queda abierto
  const desactivar = async () => {
    const funcionario = modal.funcionario;
    await desactivarFuncionarioService(funcionario.usuarioId);
    terminarAccion(`Se desactivó a ${nombreCompleto(funcionario)}.`);
  };

  // Reactivar no pide confirmación: no corta el acceso de nadie
  const reactivar = async (funcionario) => {
    try {
      await reactivarFuncionarioService(funcionario.usuarioId);
      terminarAccion(`Se reactivó a ${nombreCompleto(funcionario)}.`);
    } catch (errorReactivar) {
      setAviso({ tipo: "error", texto: errorReactivar.message });
    }
  };

  // Se busca por nombre, rut, correo o recinto mientras se escribe
  const funcionariosVisibles = funcionarios.filter((funcionario) => coincide(funcionario, busqueda));
  const textoCantidad =
    funcionariosVisibles.length === 1 ? "1 funcionario" : `${funcionariosVisibles.length} funcionarios`;

  return (
    <div>
      {/* Encabezado */}
      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Funcionarios</h1>
            <p className="text-sm text-slate-500">Cuentas de quienes reciben y entregan objetos en cada recinto</p>
          </div>
          <button type="button" onClick={() => setModal({ tipo: "agregar" })} className={ESTILO_BOTON_PRIMARIO}>
            Agregar funcionario
          </button>
        </div>
      </header>

      <main className="space-y-6 px-6 py-6">
        {/* Resultado de la última acción, como notificación arriba a la derecha */}
        <Toast aviso={aviso} onCerrar={() => setAviso(null)} />

        {/* Búsqueda */}
        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar por nombre, rut, correo o recinto"
          aria-label="Buscar funcionario"
          className="w-full max-w-md rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
        />

        {/* Error del backend (ej: sesión expirada) */}
        {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        {/* Cargando */}
        {loading && <p className="p-8 text-center text-slate-500">Cargando funcionarios...</p>}

        {/* Sin resultados */}
        {!loading && !error && funcionariosVisibles.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm ring-1 ring-slate-200">
            {busqueda.trim()
              ? "Ningún funcionario coincide con la búsqueda."
              : "Todavía no hay funcionarios. Agrega el primero para que su recinto pueda recibir objetos."}
          </p>
        )}

        {/* Tabla */}
        {!loading && funcionariosVisibles.length > 0 && (
          <section className="space-y-2">
            <p className="text-sm text-slate-500">{textoCantidad}</p>
            <TablaFuncionarios
              funcionarios={funcionariosVisibles}
              onCambiarRecinto={(funcionario) => setModal({ tipo: "recinto", funcionario })}
              onDesactivar={(funcionario) => setModal({ tipo: "desactivar", funcionario })}
              onReactivar={reactivar}
            />
          </section>
        )}
      </main>

      {/* Modales */}
      {modal?.tipo === "agregar" && (
        <FormularioFuncionario recintos={recintos} onAgregado={funcionarioAgregado} onCerrar={cerrarModal} />
      )}
      {modal?.tipo === "recinto" && (
        <CambiarRecintoModal funcionario={modal.funcionario} recintos={recintos} onCambiado={recintoCambiado} onCerrar={cerrarModal} />
      )}
      {modal?.tipo === "desactivar" && (
        <ModalConfirmacion
          titulo={`¿Desactivar a ${nombreCompleto(modal.funcionario)}?`}
          mensaje="No podrá ingresar al sistema y se cerrarán sus sesiones abiertas. Los objetos, citaciones y entregas que registró se conservan, y puedes reactivarlo cuando quieras."
          textoConfirmar="Desactivar"
          peligro
          onConfirmar={desactivar}
          onCerrar={cerrarModal}
        />
      )}
    </div>
  );
}
