// Consulta el rol de la sesión actual para adaptar la interfaz.

import { useEffect, useState } from "react";
import { escucharCambiosSesion, obtenerTokenSesion } from "../lib/session.js";
import { consultarApi } from "../services/api.js";

export function useRolUsuario() {
  const [rol, setRol] = useState(null);

  useEffect(() => {
    let sigueActivo = true;

    // Consulta el perfil y actualiza el rol al cambiar la sesión.
    const actualizarRol = async () => {
      const token = obtenerTokenSesion();
      if (!token) {
        setRol(null);
        return;
      }

      try {
        const usuario = await consultarApi("/usuarios/perfil", token);
        if (sigueActivo && obtenerTokenSesion() === token) {
          setRol(usuario.rol?.nombre || null);
        }
      } catch {
        if (sigueActivo && obtenerTokenSesion() === token) setRol(null);
      }
    };

    actualizarRol();
    const dejarDeEscuchar = escucharCambiosSesion(actualizarRol);
    return () => {
      sigueActivo = false;
      dejarDeEscuchar();
    };
  }, []);

  return rol;
}
