// Automated API tests for recintos, funcionarios, inventario and alumnos (strikes).
// Run: API_URL=http://146.83.198.35:1537/api node --test tests/
// The accounts are the ones created by seed.js; override them with env vars if they change.
import { test, describe, before } from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";

const API_URL = process.env.API_URL || "http://localhost:3001/api";
const ADMIN = { correo: process.env.ADMIN_CORREO || "admin@ubiobio.cl", password: process.env.ADMIN_PASSWORD || "Administrador123!" };
const FUNCIONARIO = { correo: process.env.FUNC_CORREO || "funcionario@ubiobio.cl", password: process.env.FUNC_PASSWORD || "Funcionario123!" };
const ALUMNO = { correo: process.env.ALUMNO_CORREO || "alumno@alumnos.ubiobio.cl", password: process.env.ALUMNO_PASSWORD || "Alumno123!" };

const MOTIVO_STRIKE = "Prueba automatizada: el alumno no se presentó a la citación acordada.";
const FUNDAMENTO_DESBLOQUEO = "Prueba automatizada: se revisó el caso y se levanta el bloqueo de la cuenta.";

// Calls the API and returns the status and parsed body
async function llamar(metodo, ruta, { cookie, body, form } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  let cuerpo;
  if (form) {
    cuerpo = form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    cuerpo = JSON.stringify(body);
  }
  const respuesta = await fetch(`${API_URL}${ruta}`, { method: metodo, headers, body: cuerpo });
  const texto = await respuesta.text();
  let datos = null;
  try {
    datos = JSON.parse(texto);
  } catch {
    datos = texto;
  }
  return { status: respuesta.status, datos, headers: respuesta.headers };
}

// Logs in and returns the accessToken cookie
async function iniciarSesion(ruta, credenciales) {
  const respuesta = await llamar("POST", ruta, { body: credenciales });
  assert.equal(respuesta.status, 200, `No se pudo iniciar sesión como ${credenciales.correo}`);
  const cookie = respuesta.headers.get("set-cookie");
  return cookie.split(";")[0];
}

// Valid Chilean RUT for a given number
function rutValido(numero) {
  let suma = 0;
  let multiplicador = 2;
  for (const digito of String(numero).split("").reverse()) {
    suma += Number(digito) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  const dv = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  return `${numero}-${dv}`;
}

// Minimal solid-colour PNG used as the object photo
function crearPng(ancho, alto) {
  const tablaCrc = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buffer) => {
    let c = 0xffffffff;
    for (const byte of buffer) c = tablaCrc[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const bloque = (tipo, datos) => {
    const largo = Buffer.alloc(4);
    largo.writeUInt32BE(datos.length);
    const tipoYDatos = Buffer.concat([Buffer.from(tipo), datos]);
    const suma = Buffer.alloc(4);
    suma.writeUInt32BE(crc(tipoYDatos));
    return Buffer.concat([largo, tipoYDatos, suma]);
  };
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(ancho, 0);
  cabecera.writeUInt32BE(alto, 4);
  cabecera[8] = 8;
  cabecera[9] = 2;
  const fila = Buffer.concat([Buffer.from([0]), Buffer.alloc(ancho * 3, 120)]);
  const pixeles = Buffer.concat(Array.from({ length: alto }, () => fila));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloque("IHDR", cabecera),
    bloque("IDAT", deflateSync(pixeles)),
    bloque("IEND", Buffer.alloc(0)),
  ]);
}

let cookieAdmin;
let cookieFuncionario;
let cookieAlumno;
let alumnoId;

before(async () => {
  cookieAdmin = await iniciarSesion("/auth/login/personal", ADMIN);
  cookieFuncionario = await iniciarSesion("/auth/login/personal", FUNCIONARIO);
  cookieAlumno = await iniciarSesion("/auth/login", ALUMNO);
  const perfil = await llamar("GET", "/auth/me", { cookie: cookieAlumno });
  alumnoId = perfil.datos.data.usuarioId;
});

describe("Recintos", () => {
  const nombre = `Recinto prueba ${Date.now()}`;
  let recintoId;

  test("CP-01 Sin sesión no se puede ver la lista de recintos", async () => {
    const r = await llamar("GET", "/recintos");
    assert.equal(r.status, 401);
  });

  test("CP-02 Un alumno no puede crear recintos", async () => {
    const r = await llamar("POST", "/recintos", {
      cookie: cookieAlumno,
      body: { nombre, latitud: -36.82, longitud: -73.01, horarioAtencion: "Lunes a viernes 08:00-18:00" },
    });
    assert.equal(r.status, 403);
  });

  test("CP-03 El administrador crea un recinto con datos válidos", async () => {
    const r = await llamar("POST", "/recintos", {
      cookie: cookieAdmin,
      body: { nombre, latitud: -36.82, longitud: -73.01, horarioAtencion: "Lunes a viernes 08:00-18:00" },
    });
    assert.equal(r.status, 201);
    assert.equal(r.datos.data.nombre, nombre);
    assert.equal(r.datos.data.estado, "Activo");
    recintoId = r.datos.data.recintoId;
  });

  test("CP-04 No se puede crear un recinto con un nombre repetido", async () => {
    const r = await llamar("POST", "/recintos", {
      cookie: cookieAdmin,
      body: { nombre, latitud: -36.82, longitud: -73.01, horarioAtencion: "Lunes a viernes 08:00-18:00" },
    });
    assert.equal(r.status, 409);
    assert.equal(r.datos.message, "Ya existe un recinto con ese nombre.");
  });

  test("CP-05 Se rechaza una latitud fuera de rango", async () => {
    const r = await llamar("POST", "/recintos", {
      cookie: cookieAdmin,
      body: { nombre: `${nombre} B`, latitud: 120, longitud: -73.01, horarioAtencion: "Lunes a viernes" },
    });
    assert.equal(r.status, 400);
  });

  test("CP-06 El administrador desactiva el recinto", async () => {
    const r = await llamar("PATCH", `/recintos/${recintoId}/desactivar`, { cookie: cookieAdmin });
    assert.equal(r.status, 200);
    assert.equal(r.datos.data.estado, "Inactivo");
  });

  test("CP-07 No se puede desactivar un recinto ya desactivado", async () => {
    const r = await llamar("PATCH", `/recintos/${recintoId}/desactivar`, { cookie: cookieAdmin });
    assert.equal(r.status, 409);
    assert.equal(r.datos.message, "El recinto ya está desactivado.");
  });

  test("CP-08 El filtro por estado solo devuelve recintos de ese estado", async () => {
    const r = await llamar("GET", "/recintos?estado=Inactivo", { cookie: cookieAdmin });
    assert.equal(r.status, 200);
    assert.ok(r.datos.data.length > 0);
    assert.ok(r.datos.data.every((recinto) => recinto.estado === "Inactivo"));
  });
});

describe("Funcionarios", () => {
  test("CP-09 Un funcionario no puede ver la lista de funcionarios", async () => {
    const r = await llamar("GET", "/funcionarios", { cookie: cookieFuncionario });
    assert.equal(r.status, 403);
  });

  test("CP-10 El administrador ve la lista de funcionarios", async () => {
    const r = await llamar("GET", "/funcionarios", { cookie: cookieAdmin });
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.datos.data));
    assert.ok(r.datos.data.every((funcionario) => funcionario.passwordHash === undefined));
  });

  test("CP-11 Buscar un funcionario que no existe responde 404", async () => {
    const r = await llamar("GET", "/funcionarios/999999", { cookie: cookieAdmin });
    assert.equal(r.status, 404);
  });

  test("CP-12 Se rechaza crear un funcionario con un RUT inválido", async () => {
    const r = await llamar("POST", "/funcionarios", {
      cookie: cookieAdmin,
      body: { rut: "12345678-0", nombre: "Pedro", apellidos: "Soto", correo: "pedro.soto@ubiobio.cl", recintoId: 1 },
    });
    assert.equal(r.status, 400);
  });

  test("CP-13 No se puede crear un funcionario con un correo ya registrado", async () => {
    const r = await llamar("POST", "/funcionarios", {
      cookie: cookieAdmin,
      body: { rut: rutValido(Date.now() % 20000000 + 5000000), nombre: "Pedro", apellidos: "Soto", correo: FUNCIONARIO.correo, recintoId: 1 },
    });
    assert.equal(r.status, 409);
    assert.equal(r.datos.message, "El correo ya está registrado en otra cuenta.");
  });
});

describe("Inventario", () => {
  let tipoObjetoId;
  let recintoHallazgoId;

  before(async () => {
    const tipos = await llamar("GET", "/tipos-objeto", { cookie: cookieFuncionario });
    tipoObjetoId = tipos.datos.data.find((tipo) => tipo.estado === "Activo").tipoObjetoId;
    const recintos = await llamar("GET", "/recintos?estado=Activo", { cookie: cookieFuncionario });
    recintoHallazgoId = recintos.datos.data[0].recintoId;
  });

  test("CP-14 El funcionario ve el inventario general", async () => {
    const r = await llamar("GET", "/inventario", { cookie: cookieFuncionario });
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.datos.data));
    assert.ok(r.datos.data.length <= 20);
  });

  test("CP-15 El filtro por estado solo devuelve objetos de ese estado", async () => {
    const r = await llamar("GET", "/inventario?estado=Disponible", { cookie: cookieFuncionario });
    assert.equal(r.status, 200);
    assert.ok(r.datos.data.every((objeto) => objeto.estado === "Disponible"));
  });

  test("CP-16 Se rechaza un rango de fechas invertido", async () => {
    const r = await llamar("GET", "/inventario?fechaDesde=2026-11-20&fechaHasta=2026-11-01", { cookie: cookieFuncionario });
    assert.equal(r.status, 400);
  });

  test("CP-17 Un alumno no puede ver el inventario", async () => {
    const r = await llamar("GET", "/inventario", { cookie: cookieAlumno });
    assert.equal(r.status, 403);
  });

  test("CP-18 No se puede registrar un objeto sin fotografía", async () => {
    const form = new FormData();
    form.append("tipoObjetoId", String(tipoObjetoId));
    form.append("recintoHallazgoId", String(recintoHallazgoId));
    form.append("color", "Negro");
    form.append("descripcion", "Mochila negra con un llavero de prueba automatizada.");
    form.append("fechaRecepcion", new Date().toISOString());
    const r = await llamar("POST", "/inventario", { cookie: cookieFuncionario, form });
    assert.equal(r.status, 400);
    assert.equal(r.datos.message, "Debes adjuntar al menos una fotografía");
  });

  test("CP-19 El funcionario registra un objeto con fotografía", async () => {
    const form = new FormData();
    form.append("tipoObjetoId", String(tipoObjetoId));
    form.append("recintoHallazgoId", String(recintoHallazgoId));
    form.append("color", "Negro");
    form.append("descripcion", "Mochila negra con un llavero de prueba automatizada.");
    form.append("fechaRecepcion", new Date().toISOString());
    form.append("fotos", new Blob([crearPng(640, 480)], { type: "image/png" }), "foto.png");
    const r = await llamar("POST", "/inventario", { cookie: cookieFuncionario, form });
    assert.equal(r.status, 201);
    assert.equal(r.datos.data.estado, "Disponible");
    assert.equal(r.datos.data.fotos.length, 1);
    assert.equal(r.datos.data.entregadoPorAlumnoId, null);
  });
});

describe("Alumnos y strikes", () => {
  test("CP-20 El funcionario busca alumnos por correo", async () => {
    const r = await llamar("GET", `/alumnos?busqueda=${encodeURIComponent(ALUMNO.correo)}`, { cookie: cookieFuncionario });
    assert.equal(r.status, 200);
    assert.ok(r.datos.data.some((alumno) => alumno.correo === ALUMNO.correo));
  });

  test("CP-21 Se rechaza un strike con un motivo de menos de 20 caracteres", async () => {
    const r = await llamar("POST", `/alumnos/${alumnoId}/strikes`, { cookie: cookieFuncionario, body: { motivo: "No vino" } });
    assert.equal(r.status, 400);
  });

  test("CP-22 El administrador no puede asignar strikes", async () => {
    const r = await llamar("POST", `/alumnos/${alumnoId}/strikes`, { cookie: cookieAdmin, body: { motivo: MOTIVO_STRIKE } });
    assert.equal(r.status, 403);
  });

  test("CP-23 Al tercer strike vigente la cuenta del alumno queda bloqueada", async () => {
    const ficha = await llamar("GET", `/alumnos/${alumnoId}`, { cookie: cookieFuncionario });
    assert.equal(ficha.datos.data.estado, "Activo");
    let r;
    let vigentes = ficha.datos.data.strikesRecibidos.filter((strike) => strike.vigente).length;
    while (vigentes < 3) {
      r = await llamar("POST", `/alumnos/${alumnoId}/strikes`, { cookie: cookieFuncionario, body: { motivo: MOTIVO_STRIKE } });
      assert.equal(r.status, 201);
      vigentes += 1;
    }
    const despues = await llamar("GET", `/alumnos/${alumnoId}`, { cookie: cookieFuncionario });
    assert.equal(despues.datos.data.estado, "Bloqueado");
  });

  test("CP-24 Un alumno bloqueado no puede iniciar sesión", async () => {
    const r = await llamar("POST", "/auth/login", { body: ALUMNO });
    assert.notEqual(r.status, 200);
  });

  test("CP-25 No se puede asignar un strike a una cuenta ya bloqueada", async () => {
    const r = await llamar("POST", `/alumnos/${alumnoId}/strikes`, { cookie: cookieFuncionario, body: { motivo: MOTIVO_STRIKE } });
    assert.equal(r.status, 409);
    assert.equal(r.datos.message, "La cuenta del alumno ya está bloqueada.");
  });

  test("CP-26 Un funcionario no puede desbloquear cuentas", async () => {
    const r = await llamar("PATCH", `/alumnos/${alumnoId}/desbloquear`, {
      cookie: cookieFuncionario,
      body: { fundamento: FUNDAMENTO_DESBLOQUEO, confirmacion: true },
    });
    assert.equal(r.status, 403);
  });

  test("CP-27 El administrador desbloquea la cuenta y el contador vuelve a cero", async () => {
    const r = await llamar("PATCH", `/alumnos/${alumnoId}/desbloquear`, {
      cookie: cookieAdmin,
      body: { fundamento: FUNDAMENTO_DESBLOQUEO, confirmacion: true },
    });
    assert.equal(r.status, 200);
    const ficha = await llamar("GET", `/alumnos/${alumnoId}`, { cookie: cookieFuncionario });
    assert.equal(ficha.datos.data.estado, "Activo");
    assert.equal(ficha.datos.data.strikesRecibidos.filter((strike) => strike.vigente).length, 0);
    const login = await llamar("POST", "/auth/login", { body: ALUMNO });
    assert.equal(login.status, 200);
  });
});
