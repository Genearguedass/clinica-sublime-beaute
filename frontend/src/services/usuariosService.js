// Agrupa las solicitudes relacionadas con cuentas de usuario.

import { enviarApi } from "./api.js";

// Registra un cliente mediante el endpoint público del API.
export function registrarCliente(datos) {
  return enviarApi("/usuarios/registro", datos);
}
