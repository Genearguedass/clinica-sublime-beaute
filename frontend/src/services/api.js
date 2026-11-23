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

// Actualiza un recurso mediante PATCH usando la sesión activa.
export async function modificarApi(ruta, datos, token) {
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(datos),
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok || resultado.success === false) {
    throw new Error(resultado.message || "No se pudo completar la solicitud.");
  }

  return resultado.data ?? resultado;
}

// Actualiza completamente un recurso mediante PUT usando la sesión activa.
export async function actualizarApi(ruta, datos, token) {
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(datos),
  });

  const resultado = await respuesta.json();

  if (!respuesta.ok || resultado.success === false) {
    throw new Error(resultado.message || "No se pudo completar la solicitud.");
  }

  return resultado.data ?? resultado;
}

// Sube una imagen y devuelve el nombre asignado por el API.
export async function subirImagen(archivo) {
  const formulario = new FormData();
  formulario.append("image", archivo);

  const respuesta = await fetch(`${URL_API}/images/upload`, {
    method: "POST",
    body: formulario,
  });
  const resultado = await respuesta.json();

  if (!respuesta.ok || resultado.success === false) {
    throw new Error(resultado.message || "No se pudo subir la imagen.");
  }

  if (!resultado.fileName) {
    throw new Error("El API no devolvió el nombre de la imagen subida.");
  }

  return resultado.fileName;
}

// Forma la dirección pública de una imagen guardada por el API.
export function obtenerUrlImagen(nombreImagen) {
  return `${URL_API}/images/download/${encodeURIComponent(nombreImagen)}`;
}
