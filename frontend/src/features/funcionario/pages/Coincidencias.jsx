import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCoincidencias } from "../hooks/useCoincidencias";
import MatchCard from "../components/MatchCard";

const ESTILO_CAMPO =
  "w-32 rounded-lg border border-slate-300 px-3 py-2 font-normal focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20";

const TEXTOS_POR_MODO = {
  objeto: {
    subtitulo: "Avisos de pérdida que podrían corresponder a un objeto del inventario.",
    etiquetaCampo: "ID del objeto",
    etiquetaResumen: (id) => `Objeto #${id}`,
    sufijoResultado: (n) => (n === 1 ? "aviso posible" : "avisos posibles"),
    sinResultados: "No hay avisos publicados que coincidan con este objeto.",
    tipoTarjeta: "aviso",
  },
  aviso: {
    subtitulo: "Objetos del inventario que podrían corresponder a un aviso de pérdida.",
    etiquetaCampo: "ID del aviso",
    etiquetaResumen: (id) => `Aviso #${id}`,
    sufijoResultado: (n) => (n === 1 ? "objeto posible" : "objetos posibles"),
    sinResultados: "No hay objetos disponibles que coincidan con este aviso.",
    tipoTarjeta: "objeto",
  },
};

export default function Coincidencias() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [consultaInicial] = useState(() => {
    const avisoIdParam = searchParams.get("avisoId");
    const objetoIdParam = searchParams.get("objetoId");
    const id = Number(avisoIdParam || objetoIdParam);

    return {
      modo: avisoIdParam ? "aviso" : "objeto",
      idInicial: Number.isSafeInteger(id) && id > 0 ? id : null,
    };
  });
  const { modo, idInicial } = consultaInicial;

  useEffect(() => {
    if (searchParams.has("avisoId") || searchParams.has("objetoId")) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const { resultado, loading, error, buscar } = useCoincidencias(modo, idInicial);
  const [idIngresado, setIdIngresado] = useState(idInicial ? String(idInicial) : "");

  const textos = TEXTOS_POR_MODO[modo];

  const enviar = (evento) => {
    evento.preventDefault();
    if (idIngresado) buscar(Number(idIngresado));
  };

  const total = resultado?.totalResultados ?? 0;
  const idConsultado = resultado?.objetoConsultado?.id ?? resultado?.avisoConsultado?.id;

  return (
    <div>
      <header className="border-b border-slate-200 bg-white">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-slate-900">Coincidencias</h1>
          <p className="text-sm text-slate-500">{textos.subtitulo} Es una ayuda: la decisión es del funcionario (RF20).</p>
        </div>
      </header>

      <main className="space-y-6 px-6 py-6">
        <form onSubmit={enviar} className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            {textos.etiquetaCampo}
            <input
              type="number"
              min="1"
              required
              className={ESTILO_CAMPO}
              value={idIngresado}
              onChange={(evento) => setIdIngresado(evento.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buscar coincidencias
          </button>
        </form>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error.status === 401 ? (
              <>Tu sesión expiró. <Link to="/login" className="underline">Inicia sesión de nuevo</Link>.</>
            ) : (
              error.mensaje
            )}
          </p>
        )}

        {loading && <p className="p-8 text-center text-slate-500">Analizando coincidencias...</p>}

        {!loading && resultado && (
          <>
            <p className="text-sm text-slate-600">
              {textos.etiquetaResumen(idConsultado)} · {total} {textos.sufijoResultado(total)}
            </p>

            {total === 0 ? (
              <p className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-sm">{textos.sinResultados}</p>
            ) : (
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {resultado.data.map((coincidencia) => (
                  <MatchCard
                    key={coincidencia.avisoId ?? coincidencia.objetoId}
                    coincidencia={coincidencia}
                    tipo={textos.tipoTarjeta}
                    idConsultado={idConsultado}
                    onCitado={() => buscar(idConsultado)}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}