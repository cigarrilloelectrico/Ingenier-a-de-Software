import { useEffect, useState } from 'react';
import {
  obtenerRecintos,
  obtenerTiposObjeto,
  registrarObjeto,
} from '../services/inventario.service';
import Modal from './Modal';
import { obtenerAlumnosService } from '../services/alumno.services';
import { ESTILO_BOTON_PRIMARIO, ESTILO_BOTON_SECUNDARIO } from './estilosBotones';

// Mismo estilo que CampoTexto y CampoSelect
const ESTILO_ETIQUETA = 'text-xs font-semibold uppercase tracking-wide text-slate-500';
const ESTILO_CAMPO =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10';

// Fecha de hoy en hora local (AAAA-MM-DD); toISOString usaría UTC y en la noche de Chile daría el día siguiente
function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// Ventana para registrar un objeto encontrado; avisa con onRegistrado(mensaje) y se cierra con onCerrar
function RegistroObjeto({ onRegistrado, onCerrar }) {
  const [tiposObjeto, setTiposObjeto] = useState([]);
  const [recintos, setRecintos] = useState([]);

  const [formulario, setFormulario] = useState({
    tipoObjetoId: '',
    recintoHallazgoId: '',
    color: '',
    descripcion: '',
    // Por defecto hoy; se cambia si el objeto llegó antes
    fechaRecepcion: fechaDeHoy(),
  });

  const [fotos, setFotos] = useState([]);
  // Entregado por: alumno registrado elegido desde el buscador (opcional)
  const [busquedaAlumno, setBusquedaAlumno] = useState('');
  const [alumnosEncontrados, setAlumnosEncontrados] = useState([]);
  const [alumnoElegido, setAlumnoElegido] = useState(null);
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

  // Busca alumnos mientras se escribe, esperando 300 ms para no consultar en cada tecla
  useEffect(() => {
    const texto = busquedaAlumno.trim();
    if (texto.length < 2) return;

    const espera = setTimeout(async () => {
      try {
        const respuesta = await obtenerAlumnosService({ busqueda: texto });
        setAlumnosEncontrados(respuesta.data.slice(0, 5));
      } catch {
        setAlumnosEncontrados([]);
      }
    }, 300);

    return () => clearTimeout(espera);
  }, [busquedaAlumno]);

  // Con menos de 2 letras no se muestran sugerencias
  const sugerencias = busquedaAlumno.trim().length >= 2 ? alumnosEncontrados : [];

  function elegirAlumno(alumno) {
    setAlumnoElegido(alumno);
    setBusquedaAlumno('');
    setAlumnosEncontrados([]);
  }

  function nombreAlumno(alumno) {
    if (alumno.nombre) {
      return `${alumno.nombre} ${alumno.apellidos}`;
    }
    return alumno.correo;
  }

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

    if (alumnoElegido) {
      datos.append('entregadoPorAlumnoId', alumnoElegido.usuarioId);
    }

    fotos.forEach((foto) => {
      datos.append('fotos', foto);
    });

    try {
      setCargando(true);

      const respuesta = await registrarObjeto(datos);

      onRegistrado(respuesta.message || 'Objeto registrado correctamente.');
    } catch (error) {
      setError(error.message || 'No se pudo registrar el objeto.');
    } finally {
      setCargando(false);
    }
  }

  const fechaActual = fechaDeHoy();

  return (
    <Modal
      titulo="Registrar objeto encontrado"
      descripcion="El objeto queda disponible en el inventario de tu recinto."
      onCerrar={onCerrar}
      anchoMaximo="max-w-2xl"
    >
      <form onSubmit={manejarEnvio} className="space-y-5">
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

        <div className="flex flex-col gap-1.5">
          <label htmlFor="buscarAlumno" className={ESTILO_ETIQUETA}>
            Entregado por (opcional)
          </label>

          {alumnoElegido ? (
            <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5">
              <div>
                <p className="text-sm font-medium text-slate-900">{nombreAlumno(alumnoElegido)}</p>
                <p className="text-xs text-slate-500">{alumnoElegido.rut || alumnoElegido.correo}</p>
              </div>
              <button
                type="button"
                onClick={() => setAlumnoElegido(null)}
                className="text-sm font-medium text-blue-900 hover:underline"
              >
                Quitar
              </button>
            </div>
          ) : (
            <div className="relative">
              <input
                id="buscarAlumno"
                type="text"
                value={busquedaAlumno}
                onChange={(evento) => setBusquedaAlumno(evento.target.value)}
                placeholder="Buscar alumno por nombre, rut o correo"
                autoComplete="off"
                className={ESTILO_CAMPO}
              />
              {sugerencias.length > 0 && (
                <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                  {sugerencias.map((alumno) => (
                    <li key={alumno.usuarioId}>
                      <button
                        type="button"
                        onClick={() => elegirAlumno(alumno)}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50"
                      >
                        <span className="block text-sm text-slate-900">{nombreAlumno(alumno)}</span>
                        <span className="block text-xs text-slate-500">{alumno.rut || alumno.correo}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <span className="text-xs text-slate-500">
            Si no lo entregó un alumno, queda registrado con tu nombre.
          </span>
        </div>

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

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCerrar} className={ESTILO_BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" disabled={cargando} className={ESTILO_BOTON_PRIMARIO}>
            {cargando ? 'Registrando...' : 'Registrar objeto'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default RegistroObjeto;