import { prisma } from "../config/configDb.js";
import { asignarStrikeService } from "./alumno.service.js";

const errorHttp = (statusCode, message) => Object.assign(new Error(message), { statusCode });

export async function crearCitacionService(funcionario, avisoId, objetoId) {
  const aviso = await prisma.aviso.findUnique({ where: { avisoId } });
  if (!aviso) throw errorHttp(404, "El aviso no existe.");
  if (aviso.estado !== "Publicado") {
    throw errorHttp(409, `El aviso no está publicado (estado: ${aviso.estado}).`);
  }

  const objeto = await prisma.objeto.findUnique({ where: { objetoId } });
  if (!objeto) throw errorHttp(404, "El objeto no existe.");
  if (objeto.estado !== "Disponible") {
    throw errorHttp(409, `El objeto no está disponible (estado: ${objeto.estado}).`);
  }
  if (objeto.recintoId !== funcionario.recintoId) {
    throw errorHttp(403, "Solo puedes citar por objetos depositados en tu propio recinto.");
  }

  return await prisma.$transaction(async (tx) => {
    const citacion = await tx.citacion.create({
      data: { avisoId, objetoId, funcionarioId: funcionario.usuarioId, tipo: "Retiro" },
    });
    await tx.aviso.update({ where: { avisoId }, data: { estado: "Citado" } });
    await tx.objeto.update({ where: { objetoId }, data: { estado: "Reservado" } });
    return citacion;
  });
}

export async function obtenerCitacionesVigentesService(funcionario) {
  return await prisma.citacion.findMany({
    where: { estado: "Vigente", objeto: { recintoId: funcionario.recintoId } },
    include: {
      aviso: {
        select: {
          avisoId: true,
          color: true,
          descripcion: true,
          fechaPerdida: true,
          alumno: { select: { usuarioId: true, nombre: true, apellidos: true, correo: true } },
        },
      },
      objeto: {
        select: { objetoId: true, color: true, descripcion: true, fechaRecepcion: true, fotos: { take: 1 } },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function resolverCitacionService(citacionId, funcionario, { resultado, antecedentes, motivoStrike }) {
  const citacion = await prisma.citacion.findUnique({
    where: { citacionId },
    include: { aviso: true, objeto: true },
  });
  if (!citacion) throw errorHttp(404, "La citación no existe.");
  if (citacion.estado !== "Vigente") {
    throw errorHttp(409, `Esta citación ya fue resuelta (estado: ${citacion.estado}).`);
  }
  if (citacion.objeto.recintoId !== funcionario.recintoId) {
    throw errorHttp(403, "Solo puedes resolver citaciones de objetos depositados en tu propio recinto.");
  }

  const { avisoId, objetoId } = citacion;
  const resultadoVerificacion = resultado === "entregado" ? "Acreditada" : "NoAcreditada";

  const verificacion = await prisma.$transaction(async (tx) => {
    const verificacionCreada = await tx.verificacion.create({
      data: { citacionId, funcionarioId: funcionario.usuarioId, antecedentes, resultado: resultadoVerificacion },
    });

    await tx.citacion.update({ where: { citacionId }, data: { estado: "Resuelta" } });

    if (resultado === "entregado") {
      await tx.entrega.create({
        data: { verificacionId: verificacionCreada.verificacionId, funcionarioId: funcionario.usuarioId },
      });
      await tx.objeto.update({ where: { objetoId }, data: { estado: "Entregado" } });
      await tx.aviso.update({ where: { avisoId }, data: { estado: "Entregado" } });
    } else if (resultado === "no_acreditado") {
      await tx.objeto.update({ where: { objetoId }, data: { estado: "Disponible" } });
      await tx.aviso.update({ where: { avisoId }, data: { estado: "Rechazado" } });
    } else {
      await tx.objeto.update({ where: { objetoId }, data: { estado: "Disponible" } });
      await tx.aviso.update({ where: { avisoId }, data: { estado: "Publicado" } });
    }

    return verificacionCreada;
  });

  if (resultado === "no_acreditado") {
    await asignarStrikeService(citacion.aviso.alumnoId, funcionario, motivoStrike);
  }

  return verificacion;
}