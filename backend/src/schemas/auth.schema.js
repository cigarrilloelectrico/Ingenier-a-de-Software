import { z } from "zod";

const correoAlumnoSchema = z
  .string({ required_error: "El correo electrónico es obligatorio." })
  .trim()
  .toLowerCase()
  .max(254, "El correo electrónico no puede superar los 254 caracteres.")
  .email("El formato del correo electrónico no es válido.")
  .refine((val) => val.endsWith("@alumnos.ubiobio.cl"), {
    message: "Debe ingresar un correo institucional válido con dominio @alumnos.ubiobio.cl",
  });

export const registroAlumnoSchema = z.object({
  correo: correoAlumnoSchema,
});

export const verificarRegistroAlumnoSchema = z
  .object({
    correo: correoAlumnoSchema,
    codigo: z.string().regex(/^\d{6}$/, "El código debe tener seis dígitos."),
    passwordNueva: z
      .string({ required_error: "La contraseña es obligatoria." })
      .min(1, "La contraseña no puede estar vacía.")
      .max(128, "La contraseña no puede superar los 128 caracteres."),
    confirmarPassword: z
      .string({ required_error: "Debes confirmar la contraseña." })
      .min(1, "Debes confirmar la contraseña.")
      .max(128, "La contraseña no puede superar los 128 caracteres."),
  })
  .refine((datos) => datos.passwordNueva === datos.confirmarPassword, {
    path: ["confirmarPassword"],
    message: "Las contraseñas no coinciden.",
  });

export const loginSchema = z.object({
  correo: z
    .string({ required_error: "El correo electrónico es obligatorio." })
    .trim()
    .toLowerCase()
    .email("El formato del correo electrónico no es válido.")
    .refine((val) => val.endsWith("@alumnos.ubiobio.cl"), {
      message: "Debe ingresar un correo institucional válido con dominio @alumnos.ubiobio.cl",
    }),
  password: z
    .string({ required_error: "La contraseña es obligatoria." })
    .min(1, "La contraseña no puede estar vacía."),
});

export const loginFuncionarioSchema = z.object({
  correo: z
    .string({ required_error: "El correo electrónico es obligatorio." })
    .trim()
    .toLowerCase()
    // TEMPORAL para pruebas: acepta cualquier correo. Para volver a exigir el institucional, agregar
    // .refine((val) => val.endsWith("@ubiobio.cl"), { message: "Debe ingresar un correo institucional válido." })
    .email("El formato del correo electrónico no es válido."),
  password: z
    .string({ required_error: "La contraseña es obligatoria." })
    .min(1, "La contraseña no puede estar vacía."),
});
