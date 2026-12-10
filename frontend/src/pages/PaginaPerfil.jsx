// Muestra la información de la cuenta que inició sesión.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerTokenSesion } from "../lib/session.js";
import { consultarApi } from "../services/api.js";

function PaginaPerfil() {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(() =>
    Boolean(obtenerTokenSesion())
  );
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const token = obtenerTokenSesion();

  useEffect(() => {
    let sigueActivo = true;

    async function cargarPerfil() {
      if (!token) {
        setCargando(false);
        return;
      }

      setCargando(true);
      setError("");

      try {
        const datos = await consultarApi("/usuarios/perfil", token);
        if (sigueActivo) {
          setUsuario(datos);
        }
      } catch (errorConsulta) {
        if (sigueActivo) {
          setError(errorConsulta.message);
        }
      } finally {
        if (sigueActivo) {
          setCargando(false);
        }
      }
    }

    cargarPerfil();

    return () => {
      sigueActivo = false;
    };
  }, [token, intento]);

  const nombreCompleto = usuario
    ? [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
        .filter(Boolean)
        .join(" ")
    : "";

  return (
    <section className="profile-page" aria-labelledby="profile-title">
      {/* Encabezado de la pantalla de consulta del perfil. */}
      <header className="profile-page-heading">
        <p className="eyebrow">CUENTA PERSONAL</p>
        <h1 id="profile-title">Mi perfil</h1>
        <p>Consulta la información de tu cuenta.</p>
      </header>

      {cargando ? (
        <p className="profile-message" role="status">Cargando información del perfil…</p>
      ) : error ? (
        <div className="profile-message profile-error" role="alert">
          <p>No se pudo consultar el perfil: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
          <Link to="/login">Volver a iniciar sesión</Link>
        </div>
      ) : !usuario ? (
        <div className="profile-layout">
          <section className="profile-summary-card" aria-labelledby="profile-session-title">
            <span className="profile-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M4.5 20c.7-3.5 3.4-5.5 7.5-5.5s6.8 2 7.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <span className="profile-session-status">Sesión no iniciada</span>
            <h2 id="profile-session-title">Tu perfil personal</h2>
            <p>Inicia sesión para consultar la información asociada a tu cuenta.</p>
            <Link className="profile-login-link" to="/login">Iniciar sesión</Link>
          </section>

          <section className="profile-details-card" aria-labelledby="profile-details-title">
            <p className="eyebrow">DATOS DE LA CUENTA</p>
            <h2 id="profile-details-title">Información personal</h2>
            <p className="profile-data-note">
              Los datos aparecerán aquí después de iniciar sesión.
            </p>
          </section>
        </div>
      ) : (
        <div className="profile-layout">
          <section className="profile-summary-card" aria-labelledby="profile-session-title">
            <span className="profile-avatar" aria-hidden="true">
              {nombreCompleto.charAt(0).toLocaleUpperCase("es")}
            </span>
            <span className="profile-session-status is-active">Sesión iniciada</span>
            <h2 id="profile-session-title">{nombreCompleto}</h2>
            <p>{usuario.rol?.nombre || "Rol no disponible"}</p>
          </section>

          <section className="profile-details-card" aria-labelledby="profile-details-title">
            <p className="eyebrow">DATOS DE LA CUENTA</p>
            <h2 id="profile-details-title">Información personal</h2>
            <dl className="profile-info-list">
              <div>
                <dt>Nombre completo</dt>
                <dd>{nombreCompleto}</dd>
              </div>
              <div>
                <dt>Correo electrónico</dt>
                <dd>{usuario.correo}</dd>
              </div>
              <div>
                <dt>Teléfono</dt>
                <dd>{usuario.telefono || "No registrado"}</dd>
              </div>
              <div>
                <dt>Rol</dt>
                <dd>{usuario.rol?.nombre || "No disponible"}</dd>
              </div>
              <div>
                <dt>Estado de la cuenta</dt>
                <dd>{usuario.activo ? "Activa" : "Inactiva"}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </section>
  );
}

export default PaginaPerfil;
