import { readFile } from "node:fs/promises";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_START_OF_FRAME = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);
const JPEG_STANDALONE_MARKERS = new Set([
  0x01, 0xd8, 0xd9, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7,
]);

export function obtenerDimensionesImagen(buffer) {
  if (
    buffer.length >= 24 &&
    buffer.subarray(0, 8).equals(PNG_SIGNATURE) &&
    buffer.toString("ascii", 12, 16) === "IHDR"
  ) {
    return {
      ancho: buffer.readUInt32BE(16),
      alto: buffer.readUInt32BE(20),
    };
  }

  if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let posicion = 2;

    while (posicion < buffer.length) {
      if (buffer[posicion] !== 0xff) {
        posicion += 1;
        continue;
      }

      while (buffer[posicion] === 0xff) posicion += 1;
      const marcador = buffer[posicion];
      posicion += 1;

      if (marcador === 0xda || marcador === 0xd9) break;
      if (JPEG_STANDALONE_MARKERS.has(marcador)) continue;
      if (posicion + 2 > buffer.length) break;

      const longitud = buffer.readUInt16BE(posicion);
      if (longitud < 2 || posicion + longitud > buffer.length) break;

      if (JPEG_START_OF_FRAME.has(marcador) && longitud >= 7) {
        return {
          alto: buffer.readUInt16BE(posicion + 3),
          ancho: buffer.readUInt16BE(posicion + 5),
        };
      }

      posicion += longitud;
    }
  }

  throw new Error("La fotografía no es un archivo JPG o PNG válido.");
}

export async function obtenerDimensionesArchivoImagen(rutaArchivo) {
  return obtenerDimensionesImagen(await readFile(rutaArchivo));
}
