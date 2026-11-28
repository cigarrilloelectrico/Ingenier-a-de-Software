import { useEffect, useState } from 'react';
import {
  obtenerRecintos,
  obtenerTiposObjeto,
  registrarObjeto,
} from '../services/inventario.service';
import { Link } from 'react-router-dom';
import { ESTILO_BOTON_PRIMARIO, ESTILO_BOTON_SECUNDARIO } from './estilosBotones';

// Mismo estilo que CampoTexto y CampoSelect
const ESTILO_ETIQUETA = 'text-xs font-semibold uppercase tracking-wide text-slate-500';
const ESTILO_CAMPO =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10';

function RegistroObjeto() {
  const [tiposObjeto, setTiposObjeto] = useState([]);
  const [recintos, setRecintos] = useState([]);

  const [formulario, setFormulario] = useState({
    tipoObjetoId: '',
    recintoHallazgoId: '',
    color: '',
    descripcion: '',
    fechaRecepcion: '',
    entregadoPor: '',
  });

  const [fotos, setFotos] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [respuestaTipos, respuestaRecintos] = await Promise.all([
          obtenerTiposObjeto(),
          obtenerRecintos(),
        ]);

        setTiposObjeto(respuestaTipos.data);
        setRecintos(respuestaRecintos.data);
      } catch (error) {
        setError(error.message || 'No se pudieron cargar los tipos de objeto y recintos.');
      }
    }

    cargarDatos();
  }, []);

  function manejarCambio(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  function manejarFotos(evento) {
    setFotos(Array.from(evento.target.files));
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();

    setMensaje('');
    setError('');

    if (fotos.length === 0) {
      setError('Debes adjuntar al menos una imagen.');
      return;
    }

    const datos = new FormData();

    datos.append('tipoObjetoId', formulario.tipoObjetoId);
    datos.append('recintoHallazgoId', formulario.recintoHallazgoId);
    datos.append('color', formulario.color);
    datos.append('descripcion', formulario.descripcion);
    datos.append('fechaRecepcion', formulario.fechaRecepcion);

    if (formulario.entregadoPor.trim()) {
      datos.append('entregadoPor', formulario.entregadoPor.trim());
    }

    fotos.forEach((foto) => {
      datos.append('fotos', foto);
    });

    try {
      setCargando(true);

      const respuesta = await registrarObjeto(datos);

      setMensaje(respuesta.message || 'Objeto registrado correctamente.');

      setFormulario({
        tipoObjetoId: '',
        recintoHallazgoId: '',
        color: '',
        descripcion: '',
        fechaRecepcion: '',
        entregadoPor: '',
      });

      setFotos([]);
    } catch (error) {
      setError(error.message || 'No se pudo registrar el objeto.');
    } finally {
      setCargando(false);
    }
  }

  const fechaActual = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-full bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Registrar objeto encontrado</h1>
            <p className="text-sm text-slate-500">El objeto queda disponible en el inventario de tu recinto</p>
          </div>
          <Link to="/funcionario/inventario" className={ESTILO_BOTON_SECUNDARIO}>
            Volver al inventario
          </Link>
        </div>
      </header>

      <main className="px-6 py-6">
        <form
          onSubmit={manejarEnvio}
          className="max-w-3xl space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
        >
          {mensaje && (
            <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{mensaje}</p>
          )}
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <label htmlFor="tipoObjetoId" className="flex flex-col gap-1.5">
              <span className={ESTILO_ETIQUETA}>Tipo de objeto</span>
              <select
                id="tipoObjetoId"
                name="tipoObjetoId"
                value={formulario.tipoObjetoId}
                onChange={manejarCambio}
                required
                className={ESTILO_CAMPO}
              >
                <option value="">Seleccione un tipo</option>
                {tiposObjeto.map((tipo) => (
                  <option key={tipo.tipoObjetoId} value={tipo.tipoObjetoId}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="color" className="flex flex-col gap-1.5">
              <span className={ESTILO_ETIQUETA}>Color</span>
              <input
                id="color"
                name="color"
                type="text"
                value={formulario.color}
                onChange={manejarCambio}
                maxLength={40}
                required
                className={ESTILO_CAMPO}
              />
            </label>

            <label htmlFor="recintoHallazgoId" className="flex flex-col gap-1.5">
              <span className={ESTILO_ETIQUETA}>Lugar del hallazgo</span>
              <select
                id="recintoHallazgoId"
                name="recintoHallazgoId"
                value={formulario.recintoHallazgoId}
                onChange={manejarCambio}
                required
                className={ESTILO_CAMPO}
              >
                <option value="">Seleccione un recinto</option>
                {recintos.map((recinto) => (
                  <option key={recinto.recintoId} value={recinto.recintoId}>
                    {recinto.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="fechaRecepcion" className="flex flex-col gap-1.5">
              <span className={ESTILO_ETIQUETA}>Fecha de recepción</span>
              <input
                id="fechaRecepcion"
                name="fechaRecepcion"
                type="date"
                value={formulario.fechaRecepcion}
                onChange={manejarCambio}
                max={fechaActual}
                required
                className={ESTILO_CAMPO}
              />
            </label>
          </div>

          <label htmlFor="descripcion" className="flex flex-col gap-1.5">
            <span className={ESTILO_ETIQUETA}>Características particulares</span>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formulario.descripcion}
              onChange={manejarCambio}
              minLength={20}
              maxLength={500}
              rows={4}
              required
              className={ESTILO_CAMPO}
            />
            <span className="text-xs text-slate-500">Entre 20 y 500 caracteres.</span>
          </label>

          <label htmlFor="entregadoPor" className="flex flex-col gap-1.5">
            <span className={ESTILO_ETIQUETA}>Entregado por (opcional)</span>
            <input
              id="entregadoPor"
              name="entregadoPor"
              type="text"
              value={formulario.entregadoPor}
              onChange={manejarCambio}
              maxLength={120}
              className={ESTILO_CAMPO}
            />
          </label>

          <label htmlFor="fotos" className="flex flex-col gap-1.5">
            <span className={ESTILO_ETIQUETA}>Imágenes del objeto</span>
            <input
              id="fotos"
              name="fotos"
              type="file"
              accept="image/jpeg,image/png"
              multiple
              onChange={manejarFotos}
              required
              className="text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-900 hover:file:bg-blue-100"
            />
            <span className="text-xs text-slate-500">
              Formatos permitidos: JPG y PNG. Máximo 5 imágenes de 5 MB cada una.
            </span>
          </label>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button type="submit" disabled={cargando} className={ESTILO_BOTON_PRIMARIO}>
              {cargando ? 'Registrando...' : 'Registrar objeto'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default RegistroObjeto;