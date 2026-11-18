// Dirección base del API; se puede cambiar con VITE_API_URL.
const URL_API = import.meta.env.VITE_API_URL || "http://localhost:3000";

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
