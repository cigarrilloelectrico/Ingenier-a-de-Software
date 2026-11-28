// Compara sin mayúsculas ni tildes: "gonzalez" encuentra a "González"
function normalizar(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// true si el texto buscado aparece en alguno de los datos (los vacíos se ignoran). Sin búsqueda, todo coincide
export function coincideBusqueda(datos, busqueda) {
  const textoBuscado = normalizar(busqueda.trim());
  if (!textoBuscado) return true;

  const textoDatos = normalizar(datos.filter(Boolean).join(" "));
  return textoDatos.includes(textoBuscado);
}
