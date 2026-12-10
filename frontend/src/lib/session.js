// Guarda y recupera la sesión del navegador.

const TOKEN_SESION = "tokenAcceso";
const EVENTO_SESION = "sesion-actualizada";

// Recupera el token y migra una sesión antigua si todavía estaba en sessionStorage.
export function obtenerTokenSesion() {
  const token = localStorage.getItem(TOKEN_SESION);
  if (token) return token;

  // Conserva una sesión existente al actualizar desde sessionStorage.
  const tokenAnterior = sessionStorage.getItem(TOKEN_SESION);
  if (tokenAnterior) {
    localStorage.setItem(TOKEN_SESION, tokenAnterior);
    sessionStorage.removeItem(TOKEN_SESION);
  }

  return tokenAnterior;
}

// Guarda el token y avisa a los componentes que muestran el estado de sesión.
export function guardarTokenSesion(token) {
  localStorage.setItem(TOKEN_SESION, token);
  sessionStorage.removeItem(TOKEN_SESION);
  window.dispatchEvent(new Event(EVENTO_SESION));
}

// Cierra la sesión y actualiza la barra de navegación.
export function cerrarSesion() {
  localStorage.removeItem(TOKEN_SESION);
  sessionStorage.removeItem(TOKEN_SESION);
  window.dispatchEvent(new Event(EVENTO_SESION));
}

// Permite que la navegación se actualice cuando se inicia o se cierra sesión.
export function escucharCambiosSesion(actualizar) {
  window.addEventListener(EVENTO_SESION, actualizar);
  return () => window.removeEventListener(EVENTO_SESION, actualizar);
}
