import { useState } from "react";
import { useInventario } from "../hooks/useInventario";
import { ESTILO_BOTON_PRIMARIO } from "../../../components/estilosBotones";
import ObjetoCard from "../components/ObjetoCard";
import RegistroObjeto from "../../../components/RegistroObjeto";
import Toast from "../../../components/Toast";

const ESTILO_BOTON_PAGINA =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

// "soloLectura": el administrador ve el mismo inventario, pero sin el botón para registrar objetos
export default function Inventario({ soloLectura = false }) {
  const { objetos, filtros, loading, error, paginaSiguiente, paginaAnterior, hayPaginaSiguiente, hayPaginaAnterior, recargar } =
    useInventario();
  const [registrando, setRegistrando] = useState(false);
  // Resultado del último registro: { tipo: "exito" | "error", texto }
  const [aviso, setAviso] = useState(null);

  // Cierra la ventana, avisa y muestra el objeto nuevo en el inventario
  const objetoRegistrado = (texto) => {
    setRegistrando(false);
    setAviso({ tipo: "exito", texto });
    recargar();
  };

  return (
    <div>
      {/* Encabezado */}
      <header className="border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Inventario</h1>
            <p className="text-sm text-slate-500">Objetos encontrados en todos los recintos</p>
          </div>
          {!soloLectura && (
            <button type="button" onClick={() => setRegistrando(true)} className={ESTILO_BOTON_PRIMARIO}>
              Registrar objeto
            </button>
          )}
        </div>
      </header>

      <main className="space-y-6 px-6 py-6">
        {/* Error del backend (ej: sesión expirada) */}
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
        )}

        {/* Cargando */}
        {loading && <p className="p-8 text-center text-slate-500">Cargando inventario...</p>}

        {/* Sin resultados */}
        {!loading && !error && objetos.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">
            Todavía no hay objetos en el inventario.
          </p>
        )}

        {/* Grilla de objetos */}
        {!loading && objetos.length > 0 && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {objetos.map((objeto) => (
              <ObjetoCard key={objeto.objetoId} objeto={objeto} />
            ))}
          </section>
        )}

        {/* Paginación */}
        <nav className="flex items-center justify-between">
          <button className={ESTILO_BOTON_PAGINA} onClick={paginaAnterior} disabled={!hayPaginaAnterior || loading}>
            ← Anterior
          </button>
          <span className="text-sm text-slate-600">Página {filtros.pagina}</span>
          <button className={ESTILO_BOTON_PAGINA} onClick={paginaSiguiente} disabled={!hayPaginaSiguiente || loading}>
            Siguiente →
          </button>
        </nav>
      </main>

      {registrando && <RegistroObjeto onRegistrado={objetoRegistrado} onCerrar={() => setRegistrando(false)} />}
      <Toast aviso={aviso} onCerrar={() => setAviso(null)} />
    </div>
  );
}
