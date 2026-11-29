import { prisma } from "../config/configDb.js";

const errorHttp = (statusCode, message) => Object.assign(new Error(message), { statusCode });

export async function obtenerAvisoEditableService(avisoId, alumnoId) {
  const aviso = await prisma.aviso.findFirst({
    where: { avisoId, alumnoId },
    select: { estado: true, fotoUrl: true },
  });

  if (!aviso) {
    throw errorHttp(404, "Aviso no encontrado");
  }
  if (aviso.estado !== "Publicado") {
    throw errorHttp(409, "Solo puedes modificar avisos que sigan publicados");
  }

  return aviso;
}

export async function crearAvisoService(datos, usuarioId, archivoFoto = null) {
  const usuario = await prisma.usuario.findUnique({
    where: { usuarioId },
  });

  if (!usuario) {
    const error = new Error("Usuario no encontrado en el sistema");
    error.statusCode = 404;
    throw error;
  }

  if (usuario.rol !== "Alumno") {
    const error = new Error("Solo los usuarios con rol de alumno pueden publicar avisos de pérdida");
    error.statusCode = 403;
    throw error;
  }

  if (!usuario.nombre || !usuario.apellidos || !usuario.rut || !usuario.carreraId) {
    const error = new Error(
      "Debes tener tus datos personales completos (Nombre, Apellidos, Rut y Carrera) para poder publicar un aviso"
    );
    error.statusCode = 400;
    throw error;
  }

  const estaBloqueadoPorEstado = usuario.estado === "Bloqueado";
  const estaBloqueadoTemporal = usuario.bloqueoHastaAt && new Date(usuario.bloqueoHastaAt) > new Date();

  if (estaBloqueadoPorEstado || estaBloqueadoTemporal) {
    const error = new Error("Tu cuenta se encuentra bloqueada. No tienes permitido publicar avisos");
    error.statusCode = 403;
    throw error;
  }

  const avisosAbiertos = await prisma.aviso.count({
    where: {
      alumnoId: usuarioId,
      estado: "Publicado",
    },
  });

  if (avisosAbiertos >= 5) {
    const error = new Error(
      "No puedes publicar un nuevo aviso porque ya tienes cinco avisos abiertos simultáneamente"
    );
    error.statusCode = 400;
    throw error;
  }

  const tipoObjeto = await prisma.tipoObjeto.findUnique({
    where: { tipoObjetoId: datos.tipoObjetoId },
  });

  if (!tipoObjeto || tipoObjeto.estado !== "Activo") {
    const error = new Error("El tipo de objeto seleccionado no es válido o no se encuentra activo");
    error.statusCode = 400;
    throw error;
  }

  const recinto = await prisma.recinto.findUnique({
    where: { recintoId: datos.recintoId },
  });

  if (!recinto || recinto.estado !== "Activo") {
    const error = new Error("El recinto seleccionado no es válido o no se encuentra activo");
    error.statusCode = 400;
    throw error;
  }

  const fotoUrl = archivoFoto ? `/uploads/${archivoFoto.filename}` : null;


  const nuevoAviso = await prisma.aviso.create({
    data: {
      alumnoId: usuarioId,
      tipoObjetoId: datos.tipoObjetoId,
      recintoId: datos.recintoId,
      color: datos.color,
      descripcion: datos.descripcion,
      fechaPerdida: new Date(datos.fechaPerdida),
      fotoUrl,
      estado: "Publicado",
    },
    include: {
      tipoObjeto: {
        select: {
          tipoObjetoId: true,
          nombre: true,
        },
      },
      recinto: {
        select: {
          recintoId: true,
          nombre: true,
        },
      },
    },
  });

  return nuevoAviso;
}

export async function actualizarAvisoService(avisoId, alumnoId, datos, archivoFoto = null) {
  const avisoActual = await obtenerAvisoEditableService(avisoId, alumnoId);

  const tipoObjeto = await prisma.tipoObjeto.findUnique({
    where: { tipoObjetoId: datos.tipoObjetoId },
  });
  if (!tipoObjeto || tipoObjeto.estado !== "Activo") {
    throw errorHttp(400, "El tipo de objeto seleccionado no es válido o no se encuentra activo");
  }

  const recinto = await prisma.recinto.findUnique({
    where: { recintoId: datos.recintoId },
  });
  if (!recinto || recinto.estado !== "Activo") {
    throw errorHttp(400, "El recinto seleccionado no es válido o no se encuentra activo");
  }

  const aviso = await prisma.$transaction(async (tx) => {
    const result = await tx.aviso.updateMany({
      where: { avisoId, alumnoId, estado: "Publicado" },
      data: {
        tipoObjetoId: datos.tipoObjetoId,
        recintoId: datos.recintoId,
        color: datos.color,
        descripcion: datos.descripcion,
        fechaPerdida: new Date(datos.fechaPerdida),
        ...(archivoFoto ? { fotoUrl: `/uploads/${archivoFoto.filename}` } : {}),
      },
    });

    if (result.count === 0) {
      const actual = await tx.aviso.findFirst({
        where: { avisoId, alumnoId },
        select: { estado: true },
      });
      if (!actual) throw errorHttp(404, "Aviso no encontrado");
      throw errorHttp(409, "Solo puedes modificar avisos que sigan publicados");
    }

    const actualizado = await tx.aviso.findUnique({
      where: { avisoId },
      include: {
        tipoObjeto: { select: { tipoObjetoId: true, nombre: true } },
        recinto: { select: { recintoId: true, nombre: true } },
      },
    });
    if (!actualizado) throw errorHttp(404, "Aviso no encontrado");
    return actualizado;
  });

  return { aviso, fotoAnterior: archivoFoto ? avisoActual.fotoUrl : null };
}

export async function cerrarAvisoService(avisoId, alumnoId, { motivoCierre, comentarioCierre = "" }) {
  const result = await prisma.aviso.updateMany({
    where: { avisoId, alumnoId, estado: "Publicado" },
    data: {
      estado: "Cerrado",
      motivoCierre,
      comentarioCierre: comentarioCierre || null,
    },
  });

  if (result.count === 0) {
    const aviso = await prisma.aviso.findFirst({
      where: { avisoId, alumnoId },
      select: { estado: true },
    });
    if (!aviso) throw errorHttp(404, "Aviso no encontrado");
    if (aviso.estado === "Entregado") {
      throw errorHttp(409, "No puedes cerrar un aviso que ya fue entregado");
    }
    if (aviso.estado === "Cerrado") {
      throw errorHttp(409, "El aviso ya está cerrado");
    }
    if (aviso.estado === "Inactivo") {
      throw errorHttp(409, "No puedes cerrar un aviso inactivo");
    }
    throw errorHttp(409, "Solo puedes cerrar avisos que sigan publicados");
  }

  const avisoCerrado = await prisma.aviso.findUnique({
    where: { avisoId },
    include: {
      tipoObjeto: { select: { tipoObjetoId: true, nombre: true } },
      recinto: { select: { recintoId: true, nombre: true } },
    },
  });
  if (!avisoCerrado) throw errorHttp(404, "Aviso no encontrado");
  return avisoCerrado;
}

/**
 * @param {number} usuarioId
 */
export async function obtenerMisAvisosService(usuarioId) {
  return await prisma.aviso.findMany({
    where: {
      alumnoId: usuarioId,
    },
    include: {
      tipoObjeto: {
        select: {
          tipoObjetoId: true,
          nombre: true,
        },
      },
      recinto: {
        select: {
          recintoId: true,
          nombre: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function obtenerCatalogosService() {
  const [recintos, tiposObjeto] = await Promise.all([
    prisma.recinto.findMany({
      where: { estado: "Activo" },
      select: { recintoId: true, nombre: true },
      orderBy: { nombre: "asc" },
    }),
    prisma.tipoObjeto.findMany({
      where: { estado: "Activo" },
      select: { tipoObjetoId: true, nombre: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  return { recintos, tiposObjeto };
}

export async function obtenerForoService({
  pagina = 1,
  recintoId,
  tipoObjetoId,
  estado,
  fechaDesde,
  fechaHasta,
  orden = "reciente",
}) {
  const where = {
    recintoId,
    tipoObjetoId,
    estado: estado || { notIn: ["Cerrado", "Entregado", "Inactivo"] },
    fechaPerdida: { gte: fechaDesde, lte: fechaHasta },
  };

  return await prisma.aviso.findMany({
    where,
    include: {
      tipoObjeto: { select: { tipoObjetoId: true, nombre: true } },
      recinto: { select: { recintoId: true, nombre: true } },
      alumno: { select: { nombre: true, apellidos: true } },
    },
    orderBy: { createdAt: orden === "antiguo" ? "asc" : "desc" },
    skip: (pagina - 1) * 20,
    take: 20,
  });
}