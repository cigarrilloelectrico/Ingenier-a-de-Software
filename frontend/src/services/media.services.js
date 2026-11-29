import api from "./api";

export function urlArchivoSubido(nombreArchivo) {
  let urlBackend = api.defaults.baseURL;

  if (urlBackend.endsWith("/api")) {
    urlBackend = urlBackend.slice(0, -"/api".length);
  }
  return `${urlBackend}/uploads/${nombreArchivo}`;
}
