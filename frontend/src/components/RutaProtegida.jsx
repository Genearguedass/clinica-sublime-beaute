// Restringe pantallas y registros según la sesión, el rol y la propiedad del recurso.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "./ui/button.jsx";
import { obtenerTokenSesion } from "../lib/session.js";
import { consultarApi } from "../services/api.js";
import { obtenerCitaPorId } from "../services/catalogosService.js";

function RutaProtegida({ roles, children, recurso }) {
  const params = useParams();
  const [estado, setEstado] = useState({ cargando: true, error: "", autorizado: false, sinSesion: false });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function revisarAcceso() {
      setEstado({ cargando: true, error: "", autorizado: false, sinSesion: false });
      const token = obtenerTokenSesion();
      if (!token) {
        if (sigueActivo) setEstado({ cargando: false, error: "", autorizado: false, sinSesion: true });
        return;
      }

      try {
        const usuario = await consultarApi("/usuarios/perfil", token);
        const rol = usuario.rol?.nombre;
        if (!roles.includes(rol)) {
          if (sigueActivo) setEstado({ cargando: false, error: "", autorizado: false, sinSesion: false });
          return;
        }

        if (recurso === "agenda-empleado" && rol !== "Administrador") {
          const empleadoPropioId = usuario.empleado?.id;
          if (Number(empleadoPropioId) !== Number(params.id)) {
            if (sigueActivo) setEstado({ cargando: false, error: "", autorizado: false, sinSesion: false });
            return;
          }
        }

        if (recurso === "cita") {
          const cita = await obtenerCitaPorId(params.id);
          const esPropietario = rol === "Cliente" && Number(cita.cliente?.id) === Number(usuario.id);
          const esEmpleadoAsignado = rol === "Empleado" && Number(cita.empleado?.usuario?.id) === Number(usuario.id);
          if (rol !== "Administrador" && !esPropietario && !esEmpleadoAsignado) {
            if (sigueActivo) setEstado({ cargando: false, error: "", autorizado: false, sinSesion: false });
            return;
          }
        }

        if (sigueActivo) setEstado({ cargando: false, error: "", autorizado: true, sinSesion: false });
      } catch (errorConsulta) {
        if (sigueActivo) setEstado({ cargando: false, error: errorConsulta.message, autorizado: false, sinSesion: false });
      }
    }

    revisarAcceso();
    return () => { sigueActivo = false; };
  }, [intento, params.id, recurso, roles]);

  if (estado.cargando) return <p className="services-message" role="status">Verificando permisos…</p>;
  if (estado.sinSesion) {
    return (
      <div className="services-page">
        <p className="services-message">Inicia sesión para acceder a esta pantalla.</p>
        <Button asChild><Link to="/login">Iniciar sesión</Link></Button>
      </div>
    );
  }
  if (estado.error) {
    return (
      <div className="services-page">
        <div className="services-message services-error" role="alert">
          <p>No se pudieron verificar tus permisos: {estado.error}</p>
          <button type="button" onClick={() => setIntento((actual) => actual + 1)}>Intentar de nuevo</button>
        </div>
      </div>
    );
  }
  if (!estado.autorizado) {
    return (
      <div className="services-page">
        <p className="services-message" role="alert">No tienes permiso para consultar esta pantalla.</p>
        <Button asChild variant="outline"><Link to="/">Volver al inicio</Link></Button>
      </div>
    );
  }

  return children;
}

export default RutaProtegida;
