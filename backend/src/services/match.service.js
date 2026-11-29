import { prisma } from '../config/configDb.js';
import { MAX_CANDIDATOS, puntuarAviso, puntuarObjeto } from './match.scoring.js';

const errorHttp = (statusCode, message) => Object.assign(new Error(message), { statusCode });
const aNumero = (decimal) => Number(decimal);

export const calcularCoincidencias = async (idObjeto) => {
  const objeto = await prisma.objeto.findUnique({
    where: { objetoId: idObjeto },
    include: { recintoHallazgo: { select: { latitud: true, longitud: true } } },
  });

  if (!objeto) {
    throw errorHttp(404, 'No se encontró el objeto para calcular coincidencias.');
  }

  if (objeto.estado !== 'Disponible') {
    throw errorHttp(409, `El objeto no está disponible (estado: ${objeto.estado}).`);
  }

  const avisos = await prisma.aviso.findMany({
    where: {
      estado: 'Publicado',
      tipoObjetoId: objeto.tipoObjetoId,
      fechaPerdida: { lte: objeto.fechaRecepcion },
    },
    select: {
      avisoId: true,
      tipoObjetoId: true,
      color: true,
      descripcion: true,
      fechaPerdida: true,
      estado: true,
      recinto: { select: { latitud: true, longitud: true } },
    },
  });

  const objetoParaPuntuar = {
    tipoObjetoId: objeto.tipoObjetoId,
    color: objeto.color,
    descripcion: objeto.descripcion,
    fechaRecepcion: objeto.fechaRecepcion,
    recintoHallazgo: {
      latitud: aNumero(objeto.recintoHallazgo.latitud),
      longitud: aNumero(objeto.recintoHallazgo.longitud),
    },
  };

  const objetoBuscado = {
    id: objeto.objetoId,
    id_tipo_objeto: objeto.tipoObjetoId,
    color: objeto.color,
    fecha_hallazgo: objeto.fechaRecepcion,
  };

  const resultados = avisos
    .map((aviso) =>
      puntuarAviso(objetoParaPuntuar, {
        ...aviso,
        recinto: { latitud: aNumero(aviso.recinto.latitud), longitud: aNumero(aviso.recinto.longitud) },
      })
    )
    .sort((a, b) => b.scoreTotal - a.scoreTotal || a.avisoId - b.avisoId)
    .slice(0, MAX_CANDIDATOS);

  return { objetoBuscado, resultados };
};

export const calcularCoincidenciasDesdeAviso = async (idAviso) => {
  const aviso = await prisma.aviso.findUnique({
    where: { avisoId: idAviso },
    include: { recinto: { select: { latitud: true, longitud: true } } },
  });

  if (!aviso) {
    throw errorHttp(404, 'No se encontró el aviso para calcular coincidencias.');
  }

  if (aviso.estado !== 'Publicado') {
    throw errorHttp(409, `El aviso no está publicado (estado: ${aviso.estado}).`);
  }

  const objetos = await prisma.objeto.findMany({
    where: {
      estado: 'Disponible',
      tipoObjetoId: aviso.tipoObjetoId,
      fechaRecepcion: { gte: aviso.fechaPerdida },
    },
    select: {
      objetoId: true,
      tipoObjetoId: true,
      color: true,
      descripcion: true,
      fechaRecepcion: true,
      estado: true,
      recintoHallazgo: { select: { latitud: true, longitud: true } },
    },
  });

  const avisoParaPuntuar = {
    tipoObjetoId: aviso.tipoObjetoId,
    color: aviso.color,
    descripcion: aviso.descripcion,
    fechaPerdida: aviso.fechaPerdida,
    recinto: {
      latitud: aNumero(aviso.recinto.latitud),
      longitud: aNumero(aviso.recinto.longitud),
    },
  };

  const avisoBuscado = {
    id: aviso.avisoId,
    id_tipo_objeto: aviso.tipoObjetoId,
    color: aviso.color,
    fecha_perdida: aviso.fechaPerdida,
  };

  const resultados = objetos
    .map((objeto) =>
      puntuarObjeto(avisoParaPuntuar, {
        ...objeto,
        recintoHallazgo: {
          latitud: aNumero(objeto.recintoHallazgo.latitud),
          longitud: aNumero(objeto.recintoHallazgo.longitud),
        },
      })
    )
    .sort((a, b) => b.scoreTotal - a.scoreTotal || a.objetoId - b.objetoId)
    .slice(0, MAX_CANDIDATOS);

  return { avisoBuscado, resultados };
};