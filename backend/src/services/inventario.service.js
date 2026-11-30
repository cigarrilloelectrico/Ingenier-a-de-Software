import { prisma } from "../config/configDb.js";

const errorHttp = (statusCode, message) => Object.assign(new Error(message), { statusCode });

// Quién entregó el objeto: el alumno elegido o, si no se eligió ninguno, el funcionario que lo registra
async function resolverEntregadoPor(entregadoPorAlumnoId, funcionarioId) {
  if (entregadoPorAlumnoId) {
    const alumno = await prisma.usuario.findUnique({ where: { usuarioId: entregadoPorAlumnoId } });
    if (!alumno) throw errorHttp(404, "El alumno que entregó el objeto no existe.");
    if (alumno.rol !== "Alumno") {
      throw errorHttp(400, "El usuario seleccionado no es un alumno.");
    }
    const nombreAlumno = alumno.nombre ? `${alumno.nombre} ${alumno.apellidos}` : alumno.correo;
    return { entregadoPorAlumnoId, entregadoPor: nombreAlumno };
  }

  const funcionario = await prisma.usuario.findUnique({ where: { usuarioId: funcionarioId } });
  const nombreFuncionario = funcionario.nombre ? `${funcionario.nombre} ${funcionario.apellidos}` : funcionario.correo;
  return { entregadoPorAlumnoId: null, entregadoPor: nombreFuncionario };
}

export async function visualizarInventarioService({ pagina = 1, recintoId, tipoObjetoId, estado, fechaDesde, fechaHasta }) {
  try {
    return await prisma.objeto.findMany({
      where: {
        recintoId,
        tipoObjetoId,
        estado,
        fechaRecepcion: { gte: fechaDesde, lte: fechaHasta },
      },
      include: { tipoObjeto: true, recinto: true, fotos: true },
      orderBy: { fechaRecepcion: "desc" },
      skip: (pagina - 1) * 20,
      take: 20,
    });
  } catch (error) {
    throw new Error(`Error al obtener el inventario ${error.message}`);
  }
}

export async function registrarObjetoService(funcionarioId, recintoFuncionarioId, { tipoObjetoId, recintoHallazgoId, color, descripcion, fechaRecepcion, entregadoPorAlumnoId, fotosUrl }) {
  //Validar que el tipo y el recinto del hallazgo existan y estén activos
  const tipoObjeto = await prisma.tipoObjeto.findUnique({ where: { tipoObjetoId } });
  if (!tipoObjeto) throw errorHttp(404, "El tipo de objeto no existe.");
  if (tipoObjeto.estado !== "Activo") {
    throw errorHttp(409, "El tipo de objeto no está activo.");
  }

  const recintoHallazgo = await prisma.recinto.findUnique({ where: { recintoId: recintoHallazgoId } });
  if (!recintoHallazgo) {
    throw errorHttp(404, "El recinto del hallazgo no existe.");
  }
  if (recintoHallazgo.estado !== "Activo") {
    throw errorHttp(409, "El recinto del hallazgo no está activo.");
  }

  //Validaciones regla de negocio
  if (fechaRecepcion > new Date()) {
    const error = new Error("La fecha de recepción no puede ser futura.");
    error.statusCode = 400;
    throw error;
  }
  if (!fotosUrl || fotosUrl.length === 0) {
    const error = new Error("Debes adjuntar al menos una fotografía.");
    error.statusCode = 400;
    throw error;
  }

  // resolverEntregadoPor puede lanzar su propio error (ej: el alumno elegido no existe);
  // no se envuelve en try/catch aquí para no perder su statusCode
  const entrega = await resolverEntregadoPor(entregadoPorAlumnoId, funcionarioId);

  //Registrar el objeto en el recinto del funcionario junto con sus fotos
  return await prisma.objeto.create({
    data: {
      recintoId: recintoFuncionarioId,
      registradoPorId: funcionarioId,
      tipoObjetoId,
      recintoHallazgoId,
      color,
      descripcion,
      fechaRecepcion,
      entregadoPorAlumnoId: entrega.entregadoPorAlumnoId,
      entregadoPor: entrega.entregadoPor,
      fotos: { create: fotosUrl.map((fotoUrl) => ({ fotoUrl })) },
    },
    include: { fotos: true },
  });
}

export async function actualizarObjetoService(objetoId, recintoFuncionarioId, { tipoObjetoId, recintoHallazgoId, color, descripcion, fechaRecepcion, entregadoPorAlumnoId }) {
  try {
    //Encontrar el objeto a actualizar   
    const objeto = await prisma.objeto.findUnique({
      where: { objetoId },
      include: { citaciones: true },
    });

    //Validaciones regla de negocio
    if (!objeto) throw errorHttp(404, "Objeto no encontrado.");
    if (objeto.recintoId !== recintoFuncionarioId) {
      throw errorHttp(403, "Solo puedes modificar objetos de tu recinto.");
    }
    if (objeto.estado !== "Disponible") {
      throw errorHttp(409, "Solo se pueden modificar objetos disponibles.");
    }
    if (objeto.citaciones.length > 0) {
      throw errorHttp(409, "El objeto ya fue cruzado con un aviso y no se puede modificar.");
    }
    if (tipoObjetoId !== undefined) {
      const tipoObjeto = await prisma.tipoObjeto.findUnique({ where: { tipoObjetoId } });
      if (!tipoObjeto) throw errorHttp(404, "El tipo de objeto no existe.");
      if (tipoObjeto.estado !== "Activo") {
        throw errorHttp(409, "El tipo de objeto no está activo.");
      }
    }
    if (recintoHallazgoId !== undefined) {
      const recintoHallazgo = await prisma.recinto.findUnique({ where: { recintoId: recintoHallazgoId } });
      if (!recintoHallazgo) {
        throw errorHttp(404, "El recinto del hallazgo no existe.");
      }
      if (recintoHallazgo.estado !== "Activo") {
        throw errorHttp(409, "El recinto del hallazgo no está activo.");
      }
    }

    //Si se corrige quién lo entregó, se valida el alumno y se actualiza también su nombre
    let entrega = {};
    if (entregadoPorAlumnoId) {
      entrega = await resolverEntregadoPor(entregadoPorAlumnoId, objeto.registradoPorId);
    }

    //Validaciones Actualizar el objeto con los parametros
    return await prisma.objeto.update({
      where: { objetoId },
      data: {
        tipoObjetoId,
        recintoHallazgoId,
        color,
        descripcion,
        fechaRecepcion,
        entregadoPorAlumnoId: entrega.entregadoPorAlumnoId,
        entregadoPor: entrega.entregadoPor,
      },
    });
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error(`Error al actualizar el objeto ${error.message}`);
  }
}