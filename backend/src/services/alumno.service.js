import { prisma } from "../config/configDb.js";

const STRIKES_PARA_BLOQUEO = 3;

export async function visualizarAlumnosService({ busqueda }) {
  try {
    //Sin búsqueda se listan todos; con búsqueda, los que coinciden por rut, nombre, apellidos o correo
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
        // Solo cuentan los strikes vigentes: el desbloqueo los deja en el historial pero fuera del contador
        _count: { select: { strikesRecibidos: { where: { vigente: true } } } },
      },
      orderBy: { apellidos: "asc" },
    });
  } catch (error) {
    throw new Error(`Error al obtener los alumnos ${error.message}`);
  }
}

export async function obtenerAlumnoService(alumnoId) {
  try {
    //Ficha del alumno: datos, estado, historial de strikes y cuántos avisos ha publicado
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

    if (!alumno) throw new Error("Alumno no encontrado.");
    return alumno;
  } catch (error) {
    throw new Error(`Error al obtener el alumno ${error.message}`);
  }
}

export async function asignarStrikeService(alumnoId, funcionario, motivo) {
  try {
    //Encontrar al alumno que recibe el strike
    const alumno = await prisma.usuario.findFirst({ where: { usuarioId: alumnoId, rol: "Alumno" } });

    //Validaciones regla de negocio
    if (!alumno) throw new Error("Alumno no encontrado.");
    if (alumno.estado === "Bloqueado") throw new Error("La cuenta del alumno ya está bloqueada.");
    if (!funcionario.recintoId) throw new Error("No tienes un recinto asignado.");

    //Asignar el strike y, si es el tercero, bloquear la cuenta: o pasa todo o nada
    return await prisma.$transaction(async (transaccion) => {
      const strike = await transaccion.strike.create({
        data: { alumnoId, funcionarioId: funcionario.usuarioId, recintoId: funcionario.recintoId, motivo },
      });

      const strikesVigentes = await transaccion.strike.count({ where: { alumnoId, vigente: true } });
      if (strikesVigentes < STRIKES_PARA_BLOQUEO) {
        return { strike, strikesVigentes, bloqueado: false };
      }

      //Tercer strike: bloquear la cuenta y cerrar las sesiones abiertas
      await transaccion.usuario.update({ where: { usuarioId: alumnoId }, data: { estado: "Bloqueado" } });
      await transaccion.sesion.updateMany({
        where: { usuarioId: alumnoId, cerradaAt: null },
        data: { cerradaAt: new Date() },
      });

      //Sus avisos pendientes quedan inactivos (no se borran: vuelven a publicarse si Rectoría desbloquea)
      const avisosPendientes = await transaccion.aviso.findMany({
        where: { alumnoId, estado: { in: ["Publicado", "Citado"] } },
        select: { avisoId: true },
      });
      const idsAvisos = avisosPendientes.map((aviso) => aviso.avisoId);
      await transaccion.aviso.updateMany({ where: { avisoId: { in: idsAvisos } }, data: { estado: "Inactivo" } });

      //Los objetos reservados por una citación de esos avisos vuelven a estar disponibles, y esa citación caduca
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
    throw new Error(`Error al asignar el strike ${error.message}`);
  }
}

export async function desbloquearAlumnoService(alumnoId, administradorId, fundamento) {
  try {
    //Encontrar al alumno a desbloquear
    const alumno = await prisma.usuario.findFirst({ where: { usuarioId: alumnoId, rol: "Alumno" } });

    //Validaciones regla de negocio
    if (!alumno) throw new Error("Alumno no encontrado.");
    if (alumno.estado !== "Bloqueado") throw new Error("La cuenta del alumno no está bloqueada.");

    //Desbloquear y registrarlo en la bitácora juntos
    return await prisma.$transaction(async (transaccion) => {
      //El contador vuelve a cero, pero los strikes quedan en el historial
      await transaccion.strike.updateMany({ where: { alumnoId, vigente: true }, data: { vigente: false } });

      const alumnoDesbloqueado = await transaccion.usuario.update({
        where: { usuarioId: alumnoId },
        data: { estado: "Activo" },
        select: { usuarioId: true, nombre: true, apellidos: true, correo: true, estado: true },
      });

      //Los avisos que quedaron inactivos por el bloqueo vuelven a publicarse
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
    throw new Error(`Error al desbloquear al alumno ${error.message}`);
  }
}
