import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/configDb.js";
import { getJwtSecret, SESSION_MAX_MS, VERIFICATION_CODE_TTL_MS } from "../config/configEnv.js";
import { hashToken } from "../middleware/auth.middleware.js";
import { enviarCodigoVerificacion } from "./email.service.js";
import { esHashAntiguo, hashearPassword, verificarPassword } from "../utils/hashPassword.js";
import { verificarPoliticaPassword } from "../utils/passwordPolicy.js";

const CODIGO_EXPIRACION_MS = VERIFICATION_CODE_TTL_MS;
const INTENTOS_CODIGO_MAXIMOS = 3;
const CODIGOS_POR_HORA_MAXIMOS = 3;
const ERROR_CODIGO_REGISTRO = "El código no es válido o ha expirado. Solicita uno nuevo.";

// Registra un alumno no verificado y envía el código de verificación por correo
export const registrarAlumnoService = async ({ correo }) => {
  // 1. Normalizar el correo y verificar que no esté registrado
  const correoNormalizado = correo.trim().toLowerCase();
  const existente = await prisma.usuario.findUnique({ where: { correo: correoNormalizado } });

  if (existente) {
    if (
      existente.rol === "Alumno" &&
      existente.estado === "NoVerificado" &&
      !existente.passwordHash
    ) {
      const codigo = String(randomInt(100000, 1000000));
      const codigoHash = await bcrypt.hash(codigo, 10);
      const resultado = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT "usuarioId" FROM "Usuario" WHERE "usuarioId" = ${existente.usuarioId} FOR UPDATE`;

        const usuarioActual = await tx.usuario.findUnique({
          where: { usuarioId: existente.usuarioId },
          select: { rol: true, estado: true, passwordHash: true },
        });
        if (
          !usuarioActual ||
          usuarioActual.rol !== "Alumno" ||
          usuarioActual.estado !== "NoVerificado" ||
          usuarioActual.passwordHash
        ) {
          return "no-pendiente";
        }

        const ahora = new Date();
        const codigosRecientes = await tx.codigoVerificacion.count({
          where: {
            usuarioId: existente.usuarioId,
            proposito: "VerificarCorreo",
            createdAt: { gte: new Date(ahora.getTime() - 60 * 60 * 1000) },
          },
        });
        if (codigosRecientes >= CODIGOS_POR_HORA_MAXIMOS) return "limite";

        await tx.codigoVerificacion.updateMany({
          where: {
            usuarioId: existente.usuarioId,
            proposito: "VerificarCorreo",
            estado: "Vigente",
          },
          data: { estado: "Invalidado" },
        });
        await tx.codigoVerificacion.create({
          data: {
            usuarioId: existente.usuarioId,
            codigoHash,
            proposito: "VerificarCorreo",
            expiraAt: new Date(ahora.getTime() + CODIGO_EXPIRACION_MS),
          },
        });
        return "reenviado";
      });

      if (resultado === "limite") {
        return {
          error: "Se alcanzó el límite de códigos. Intenta nuevamente más tarde.",
          statusCode: 429,
        };
      }
      if (resultado !== "reenviado") {
        return { error: "El correo electrónico ya está registrado.", statusCode: 409 };
      }

      try {
        await enviarCodigoVerificacion({ correo: existente.correo, codigo });
      } catch (error) {
        await prisma.codigoVerificacion.updateMany({
          where: {
            usuarioId: existente.usuarioId,
            proposito: "VerificarCorreo",
            estado: "Vigente",
            codigoHash,
          },
          data: { estado: "Invalidado" },
        });
        throw error;
      }

      return {
        usuario: {
          usuarioId: existente.usuarioId,
          correo: existente.correo,
          estado: existente.estado,
        },
        reenviado: true,
      };
    }

    return {
      error: "El correo electrónico ya está registrado.",
      statusCode: 409,
    };
  }

  // 2. Generar y proteger el código de verificación
  const codigo = String(randomInt(100000, 1000000));
  const codigoHash = await bcrypt.hash(codigo, 10);
  let usuario;
  try {
    // 3. Crear la cuenta y guardar el código con una vigencia de 15 minutos
    usuario = await prisma.usuario.create({
      data: {
        correo: correoNormalizado,
        rol: "Alumno",
        estado: "NoVerificado",
        segundoFactorActivo: true,
        codigosVerificacion: {
          create: {
            codigoHash,
            proposito: "VerificarCorreo",
            expiraAt: new Date(Date.now() + CODIGO_EXPIRACION_MS),
          },
        },
      },
      select: { usuarioId: true, correo: true, estado: true },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return { error: "El correo electrónico ya está registrado.", statusCode: 409 };
    }
    throw error;
  }

  // 4. Enviar el código; si falla, evitar dejar una cuenta sin posibilidad de verificar
  try {
    await enviarCodigoVerificacion({ correo: usuario.correo, codigo });
  } catch (error) {
    await prisma.usuario.delete({ where: { usuarioId: usuario.usuarioId } });
    throw error;
  }

  // 5. No devolver el código ni el hash al cliente
  return {
    usuario: {
      usuarioId: usuario.usuarioId,
      correo: usuario.correo,
      estado: usuario.estado,
    },
  };
};

export const verificarRegistroAlumnoService = async ({
  correo,
  codigo,
  passwordNueva,
}) => {
  const correoNormalizado = correo.trim().toLowerCase();
  const usuario = await prisma.usuario.findUnique({
    where: { correo: correoNormalizado },
    select: { usuarioId: true, correo: true, rol: true, estado: true, passwordHash: true },
  });

  if (
    !usuario ||
    usuario.rol !== "Alumno" ||
    usuario.estado !== "NoVerificado" ||
    usuario.passwordHash
  ) {
    return { error: ERROR_CODIGO_REGISTRO, statusCode: 400 };
  }

  const condicionesIncumplidas = verificarPoliticaPassword(passwordNueva);
  if (condicionesIncumplidas.length > 0) {
    return {
      error: `La contraseña no cumple los requisitos: ${condicionesIncumplidas.join(" ")}`,
      statusCode: 400,
    };
  }

  const cuentaActivada = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "usuarioId" FROM "Usuario" WHERE "usuarioId" = ${usuario.usuarioId} FOR UPDATE`;

    const usuarioActual = await tx.usuario.findUnique({
      where: { usuarioId: usuario.usuarioId },
      select: { rol: true, estado: true, passwordHash: true },
    });
    if (
      !usuarioActual ||
      usuarioActual.rol !== "Alumno" ||
      usuarioActual.estado !== "NoVerificado" ||
      usuarioActual.passwordHash
    ) {
      return false;
    }

    const codigoActual = await tx.codigoVerificacion.findFirst({
      where: {
        usuarioId: usuario.usuarioId,
        proposito: "VerificarCorreo",
        estado: "Vigente",
      },
      orderBy: { createdAt: "desc" },
    });
    if (!codigoActual) return false;

    const ahora = new Date();
    if (codigoActual.expiraAt <= ahora || codigoActual.intentos >= INTENTOS_CODIGO_MAXIMOS) {
      await tx.codigoVerificacion.update({
        where: { codigoVerificacionId: codigoActual.codigoVerificacionId },
        data: { estado: "Invalidado" },
      });
      return false;
    }

    if (!(await bcrypt.compare(codigo, codigoActual.codigoHash))) {
      const intentos = codigoActual.intentos + 1;
      await tx.codigoVerificacion.update({
        where: { codigoVerificacionId: codigoActual.codigoVerificacionId },
        data: {
          intentos,
          ...(intentos >= INTENTOS_CODIGO_MAXIMOS ? { estado: "Invalidado" } : {}),
        },
      });
      return false;
    }

    const passwordHash = await hashearPassword(passwordNueva);
    await tx.codigoVerificacion.update({
      where: { codigoVerificacionId: codigoActual.codigoVerificacionId },
      data: { estado: "Usado" },
    });
    await tx.codigoVerificacion.updateMany({
      where: {
        usuarioId: usuario.usuarioId,
        proposito: "VerificarCorreo",
        estado: "Vigente",
      },
      data: { estado: "Invalidado" },
    });
    await tx.usuario.update({
      where: { usuarioId: usuario.usuarioId },
      data: { passwordHash, estado: "Activo" },
    });
    return true;
  });

  if (!cuentaActivada) {
    return { error: ERROR_CODIGO_REGISTRO, statusCode: 400 };
  }

  return {
    usuario: {
      usuarioId: usuario.usuarioId,
      correo: usuario.correo,
      estado: "Activo",
    },
  };
};

// rolesPermitidos: roles que pueden entrar por ese endpoint (ej: ["Funcionario", "Administrador"])
const loginService = async ({ correo, password, rolesPermitidos }) => {
  const correoNormalizado = correo.trim().toLowerCase();

  const usuario = await prisma.usuario.findUnique({
    where: { correo: correoNormalizado },
    include: {
      carrera: { select: { nombre: true } },
    },
  });

  const now = new Date();

  // 1. Verificar si la cuenta está en período de bloqueo temporal (15 minutos tras 5 fallos)
  if (usuario && usuario.bloqueoHastaAt && usuario.bloqueoHastaAt > now) {
    const minutosRestantes = Math.ceil(
      (usuario.bloqueoHastaAt.getTime() - now.getTime()) / (60 * 1000)
    );
    return {
      error: `Demasiados intentos fallidos consecutivos. Cuenta bloqueada temporalmente. Intente nuevamente en ${minutosRestantes} minuto(s).`,
      statusCode: 423,
    };
  }

  // 2. Validar existencia, rol permitido y contraseña (argon2, o bcrypt en cuentas antiguas)
  const tieneRolPermitido = usuario && rolesPermitidos.includes(usuario.rol);
  const tienePassword = Boolean(usuario?.passwordHash);
  let passwordValida = false;

  if (tieneRolPermitido && tienePassword) {
    passwordValida = await verificarPassword(password, usuario.passwordHash);
  }

  // Si falló el correo, el rol, la contraseña o la cuenta aún no está verificada
  const credencialesCorrectas = tieneRolPermitido && tienePassword && passwordValida && usuario.estado !== "NoVerificado";

  if (!credencialesCorrectas) {
    if (usuario && tieneRolPermitido) {
      // Suma atómica en la base de datos: con muchos intentos en paralelo, cada uno cuenta igual
      const usuarioActualizado = await prisma.usuario.update({
        where: { usuarioId: usuario.usuarioId },
        data: { intentosFallidos: { increment: 1 } },
      });

      if (usuarioActualizado.intentosFallidos >= 5) {
        await prisma.usuario.update({
          where: { usuarioId: usuario.usuarioId },
          data: { bloqueoHastaAt: new Date(Date.now() + 15 * 60 * 1000) },
        });
      }
    }

    // Mensaje unificado de seguridad según RF4
    return {
      error: "Credenciales inválidas o cuenta no disponible.",
      statusCode: 401,
    };
  }

  // 3. Resetear el contador de intentos fallidos al acertar la contraseña
  if (usuario.intentosFallidos > 0 || usuario.bloqueoHastaAt) {
    await prisma.usuario.update({
      where: { usuarioId: usuario.usuarioId },
      data: { intentosFallidos: 0, bloqueoHastaAt: null },
    });
  }

  // La contraseña es correcta: si estaba guardada con bcrypt se regenera con argon2, sin que el usuario note nada.
  // Solo si nadie la cambió en ese mismo instante (el where compara el hash leído), y si falla no impide entrar
  if (esHashAntiguo(usuario.passwordHash)) {
    try {
      await prisma.usuario.updateMany({
        where: { usuarioId: usuario.usuarioId, passwordHash: usuario.passwordHash },
        data: { passwordHash: await hashearPassword(password) },
      });
    } catch (errorMigracion) {
      console.error("No se pudo migrar la contraseña a argon2:", errorMigracion.message);
    }
  }

  // 4. Excepción explícita de cuenta bloqueada
  if (usuario.estado === "Bloqueado") {
    return {
      error: "Su cuenta ha sido bloqueada por acumulación de sanciones (strikes). Debe contactarse de manera presencial con Rectoría para solucionar su situación.",
      statusCode: 403,
    };
  }

  // 5. Cuenta de funcionario desactivada por el administrador (RF37)
  if (usuario.estado === "Desactivado") {
    return {
      error: "Su cuenta fue desactivada. Contacte al administrador.",
      statusCode: 403,
    };
  }

  // 6. Verificar que la cuenta esté activa
  if (usuario.estado !== "Activo") {
    return {
      error: "Acceso denegado. La cuenta no se encuentra activa.",
      statusCode: 403,
    };
  }

  // 7. La contraseña temporal del funcionario caduca a los 7 días (RF35)
  if (usuario.passwordTemporal && usuario.passwordExpiredAt && usuario.passwordExpiredAt < now) {
    return {
      error: "Su contraseña temporal caducó. Contacte al administrador.",
      statusCode: 401,
    };
  }

  // 8. Crear la sesión en la base de datos
  const tempHash = `temp-${randomUUID()}`;
  const expiraAt = new Date(Date.now() + SESSION_MAX_MS);

  const sesion = await prisma.sesion.create({
    data: {
      usuarioId: usuario.usuarioId,
      tokenHash: tempHash,
      expiraAt,
      ultimaActividadAt: new Date(),
    },
  });

  // Generar JWT con sesionId para validar en authMiddleware
  const token = jwt.sign(
    {
      sesionId: sesion.sesionId,
      usuarioId: usuario.usuarioId,
      rol: usuario.rol,
    },
    getJwtSecret(),
    { algorithm: "HS256", expiresIn: Math.floor(SESSION_MAX_MS / 1000) }
  );

  // Actualizar la sesión con el hash real del token
  await prisma.sesion.update({
    where: { sesionId: sesion.sesionId },
    data: { tokenHash: hashToken(token) },
  });

  return {
    token,
    usuario: {
      usuarioId: usuario.usuarioId,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      rut: usuario.rut,
      correo: usuario.correo,
      rol: usuario.rol,
      carrera: usuario.carrera?.nombre || null,
      fotoUrl: usuario.fotoUrl,
      // true = el front debe mostrar el cambio obligatorio de contraseña antes de cualquier pantalla (RF35)
      passwordTemporal: usuario.passwordTemporal,
    },
  };
};

export const loginAlumnoService = (credentials) =>
  loginService({ ...credentials, rolesPermitidos: ["Alumno"] });

export const loginFuncionarioService = (credentials) =>
  loginService({ ...credentials, rolesPermitidos: ["Funcionario"] });

// Personal de la UBB (@ubiobio.cl): funcionarios y administradores entran por el mismo formulario
export const loginPersonalService = (credentials) =>
  loginService({ ...credentials, rolesPermitidos: ["Funcionario", "Administrador"] });

/**
 * Servicio para cerrar la sesión en la base de datos.
 */
export const logoutService = async (sesionId) => {
  if (!sesionId) return;

  await prisma.sesion.updateMany({
    where: { sesionId, cerradaAt: null },
    data: { cerradaAt: new Date() },
  });
};

/**
 * Obtiene los datos del perfil del usuario actualmente autenticado.
 */
export const obtenerPerfilService = async (usuarioId) => {
  const usuario = await prisma.usuario.findUnique({
    where: { usuarioId },
    select: {
      usuarioId: true,
      nombre: true,
      apellidos: true,
      rut: true,
      correo: true,
      rol: true,
      fotoUrl: true,
      estado: true,
      passwordTemporal: true,
      carreraId: true,
      carrera: { select: { nombre: true } },
    },
  });

  if (!usuario) {
    return { error: "Usuario no encontrado.", statusCode: 404 };
  }

  return { usuario };
};
