import { prisma } from "../config/configDb.js";

export async function visualizarBitacoraService({ pagina = 1, tipoAccion, tablaAfectada }) {
  try {
    //Solo se trae el nombre del administrador, nunca el resto de sus datos (passwordHash, etc.)
    return await prisma.bitacora.findMany({
      where: { tipoAccion, tablaAfectada },
      include: {
        administrador: { select: { nombre: true, apellidos: true, correo: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (pagina - 1) * 20,
      take: 20,
    });
  } catch (error) {
    throw new Error(`Error al obtener la bitácora ${error.message}`);
  }
}
