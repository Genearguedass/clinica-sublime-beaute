import { Navigate } from "react-router-dom";
import { obtenerTokenSesion } from "../lib/session.js";

function RutaSoloVisitantes({ children }) {
  return obtenerTokenSesion() ? <Navigate to="/perfil" replace /> : children;
}

export default RutaSoloVisitantes;
