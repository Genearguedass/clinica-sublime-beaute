const TOKEN_SESION = "tokenAcceso";
const EVENTO_SESION = "sesion-actualizada";

export function obtenerTokenSesion() {
  return sessionStorage.getItem(TOKEN_SESION);
}

// Guarda el token y avisa a los componentes que muestran el estado de sesión.
export function guardarTokenSesion(token) {
  sessionStorage.setItem(TOKEN_SESION, token);
  window.dispatchEvent(new Event(EVENTO_SESION));
}

// Cierra la sesión y actualiza la barra de navegación.
export function cerrarSesion() {
  sessionStorage.removeItem(TOKEN_SESION);
  window.dispatchEvent(new Event(EVENTO_SESION));
}

export function escucharCambiosSesion(actualizar) {
  window.addEventListener(EVENTO_SESION, actualizar);
  return () => window.removeEventListener(EVENTO_SESION, actualizar);
}
