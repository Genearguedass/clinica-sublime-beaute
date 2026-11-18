// Dirección base del API; se puede cambiar con VITE_API_URL.
export const URL_API = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Consulta el API y devuelve los datos o muestra el error recibido.
export async function consultarApi(ruta, token) {
  const encabezados = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  const respuesta = await fetch(`${URL_API}${ruta}`, {
    headers: encabezados,
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok || resultado.success === false) {
    throw new Error(resultado.message || "No se pudo completar la consulta.");
  }

  return resultado.data ?? resultado;
}

// Envía datos al API y devuelve la respuesta recibida.
export async function enviarApi(ruta, datos) {
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok || resultado.success === false) {
    throw new Error(resultado.message || "No se pudo completar la solicitud.");
  }

  return resultado.data ?? resultado;
}

// Forma la dirección pública de una imagen guardada por el API.
export function obtenerUrlImagen(nombreImagen) {
  return `${URL_API}/images/download/${encodeURIComponent(nombreImagen)}`;
}
