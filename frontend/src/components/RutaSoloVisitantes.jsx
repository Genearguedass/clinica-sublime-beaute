// Evita que usuarios con sesión activa vuelvan a las pantallas de acceso.

import { Navigate } from "react-router-dom";
import { obtenerTokenSesion } from "../lib/session.js";

function RutaSoloVisitantes({ children }) {
  return obtenerTokenSesion() ? <Navigate to="/perfil" replace /> : children;
}

export default RutaSoloVisitantes;
