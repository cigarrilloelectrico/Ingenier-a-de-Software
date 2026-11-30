import { prisma } from "../config/configDb.js";

const STRIKES_PARA_BLOQUEO = 3;
const errorHttp = (statusCode, message) => Object.assign(new Error(message), { statusCode });

export async function visualizarAlumnosService({ busqueda }) {
  try {
    let coincidencias;
    if (busqueda) {
      coincidencias = [
        { rut: { contains: busqueda, mode: "insensitive" } },
        { nombre: { contains: busqueda, mode: "insensitive" } },
        { apellidos: { contains: busqueda, mode: "insensitive" } },
        { correo: { contains: busqueda, mode: "insensitive" } },
      ];
    }

    return await prisma.usuario.findMany({
      where: { rol: "Alumno", OR: coincidencias },
      select: {
        usuarioId: true,
        nombre: true,
        apellidos: true,
        rut: true,
        correo: true,
        estado: true,
        carrera: { select: { nombre: true } },
        _count: { select: { strikesRecibidos: { where: { vigente: true } } } },
      },
      orderBy: { apellidos: "asc" },
    });
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error(`Error al obtener los alumnos ${error.message}`);
  }
}

export async function obtenerAlumnoService(alumnoId) {
  try {
    const alumno = await prisma.usuario.findFirst({
      where: { usuarioId: alumnoId, rol: "Alumno" },
      select: {
        usuarioId: true,
        nombre: true,
        apellidos: true,
        rut: true,
        correo: true,
        estado: true,
        createdAt: true,
        carrera: { select: { nombre: true } },
        strikesRecibidos: {
          select: {
            strikeId: true,
            motivo: true,
            vigente: true,
            createdAt: true,
            funcionario: { select: { nombre: true, apellidos: true } },
            recinto: { select: { nombre: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: { select: { avisos: true } },
      },
    });

    if (!alumno) throw errorHttp(404, "Alumno no encontrado.");
    return alumno;
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error(`Error al obtener el alumno ${error.message}`);
  }
}

export async function asignarStrikeService(alumnoId, funcionario, motivo) {
  try {
    const alumno = await prisma.usuario.findFirst({ where: { usuarioId: alumnoId, rol: "Alumno" } });

    if (!alumno) throw errorHttp(404, "Alumno no encontrado.");
    if (alumno.estado === "Bloqueado") throw errorHttp(409, "La cuenta del alumno ya está bloqueada.");
    if (!funcionario.recintoId) throw errorHttp(403, "No tienes un recinto asignado.");

    return await prisma.$transaction(async (transaccion) => {
      const strike = await transaccion.strike.create({
        data: { alumnoId, funcionarioId: funcionario.usuarioId, recintoId: funcionario.recintoId, motivo },
      });

      const strikesVigentes = await transaccion.strike.count({ where: { alumnoId, vigente: true } });
      if (strikesVigentes < STRIKES_PARA_BLOQUEO) {
        return { strike, strikesVigentes, bloqueado: false };
      }

      await transaccion.usuario.update({ where: { usuarioId: alumnoId }, data: { estado: "Bloqueado" } });
      await transaccion.sesion.updateMany({
        where: { usuarioId: alumnoId, cerradaAt: null },
        data: { cerradaAt: new Date() },
      });

      const avisosPendientes = await transaccion.aviso.findMany({
        where: { alumnoId, estado: { in: ["Publicado", "Citado"] } },
        select: { avisoId: true },
      });
      const idsAvisos = avisosPendientes.map((aviso) => aviso.avisoId);
      await transaccion.aviso.updateMany({ where: { avisoId: { in: idsAvisos } }, data: { estado: "Inactivo" } });

      const citacionesVigentes = await transaccion.citacion.findMany({
        where: { avisoId: { in: idsAvisos }, estado: "Vigente" },
        select: { citacionId: true, objetoId: true },
      });
      await transaccion.objeto.updateMany({
        where: { objetoId: { in: citacionesVigentes.map((citacion) => citacion.objetoId) }, estado: "Reservado" },
        data: { estado: "Disponible" },
      });
      await transaccion.citacion.updateMany({
        where: { citacionId: { in: citacionesVigentes.map((citacion) => citacion.citacionId) } },
        data: { estado: "Caducada" },
      });

      return { strike, strikesVigentes, bloqueado: true };
    });
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error(`Error al asignar el strike ${error.message}`);
  }
}

export async function desbloquearAlumnoService(alumnoId, administradorId, fundamento) {
  try {
    const alumno = await prisma.usuario.findFirst({ where: { usuarioId: alumnoId, rol: "Alumno" } });

    if (!alumno) throw errorHttp(404, "Alumno no encontrado.");
    if (alumno.estado !== "Bloqueado") throw errorHttp(409, "La cuenta del alumno no está bloqueada.");

    return await prisma.$transaction(async (transaccion) => {
      await transaccion.strike.updateMany({ where: { alumnoId, vigente: true }, data: { vigente: false } });

      const alumnoDesbloqueado = await transaccion.usuario.update({
        where: { usuarioId: alumnoId },
        data: { estado: "Activo" },
        select: { usuarioId: true, nombre: true, apellidos: true, correo: true, estado: true },
      });

      await transaccion.aviso.updateMany({ where: { alumnoId, estado: "Inactivo" }, data: { estado: "Publicado" } });

      await transaccion.bitacora.create({
        data: {
          administradorId,
          tipoAccion: "DesbloquearAlumno",
          tablaAfectada: "Usuario",
          registroAfectadoId: alumnoId,
          valorAnterior: "Bloqueado",
          valorNuevo: "Activo",
          motivo: fundamento,
        },
      });

      return alumnoDesbloqueado;
    });
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error(`Error al desbloquear al alumno ${error.message}`);
  }
}