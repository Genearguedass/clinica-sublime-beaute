// Construye la barra de navegación según la sesión y el rol actual.

import clinicLogo from "../assets/logo-clinica.png";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  cerrarSesion,
  escucharCambiosSesion,
  obtenerTokenSesion,
} from "../lib/session.js";
import { consultarApi } from "../services/api.js";

function Navbar({ modulePages }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sesionActiva, setSesionActiva] = useState(() => Boolean(obtenerTokenSesion()));
  const [rolUsuario, setRolUsuario] = useState(null);
  const currentPage = pathname === "/" ? "home" : pathname.split("/")[1];
  const paginasConSesion = ["servicios", "adicionales", "horarios", "citas", "disponibilidad"];
  const paginasPersonal = ["empleados", "restricciones"];
  const paginasVisibles = modulePages.filter((page) => {
    if (paginasConSesion.includes(page)) return Boolean(rolUsuario);
    if (paginasPersonal.includes(page)) return ["Administrador", "Empleado"].includes(rolUsuario);
    return rolUsuario === "Administrador";
  });
  const moduloActivo = paginasVisibles.some((page) =>
    pathname.startsWith(`/${page}`)
  );

  useEffect(() => {
    let sigueActivo = true;

    // Consulta el perfil para conocer los módulos que puede ver esta sesión.
    const actualizarSesion = async () => {
      const token = obtenerTokenSesion();
      setSesionActiva(Boolean(token));
      if (!token) {
        setRolUsuario(null);
        return;
      }

      try {
        const usuario = await consultarApi("/usuarios/perfil", token);
        if (sigueActivo && obtenerTokenSesion() === token) {
          setRolUsuario(usuario.rol?.nombre || null);
        }
      } catch {
        if (sigueActivo && obtenerTokenSesion() === token) setRolUsuario(null);
      }
    };

    actualizarSesion();
    const dejarDeEscuchar = escucharCambiosSesion(actualizarSesion);
    return () => {
      sigueActivo = false;
      dejarDeEscuchar();
    };
  }, []);

  // Cierra la sesión local y regresa a la portada.
  const handleCerrarSesion = () => {
    cerrarSesion();
    navigate("/");
  };

  return (
    <header className="site-header sticky top-0 z-[2] flex items-center justify-between gap-6">
      <Link className="brand" to="/" aria-label="Sublime Beauté, inicio">
        <span className="brand-logo-frame">
          <img className="brand-logo" src={clinicLogo} alt="" />
        </span>
        <span className="brand-copy">
          <span className="brand-name">SUBLIME BEAUTÉ</span>
          <span className="brand-tagline">Belleza y estética</span>
        </span>
      </Link>
      <nav className="site-nav flex items-center gap-2" aria-label="Navegación principal">
        <NavLink to="/" end className={({ isActive }) => isActive ? "is-active" : ""}>
          Inicio
        </NavLink>
        {currentPage !== "login" && paginasVisibles.length > 0 && (
          <details className="module-nav relative">
            <summary className={moduloActivo ? "is-active" : ""}>
              Módulos
            </summary>
            <div className="module-menu">
              {paginasVisibles.map((page) => (
                <NavLink
                  className={({ isActive }) => isActive ? "is-active" : ""}
                  to={`/${page}`}
                  key={page}
                >
                  {page.charAt(0).toUpperCase() + page.slice(1)}
                </NavLink>
              ))}
            </div>
          </details>
        )}
        {sesionActiva ? (
          <>
            <NavLink className="login-nav-link" to="/perfil">Mi perfil</NavLink>
            <button
              className="logout-nav-button"
              type="button"
              onClick={handleCerrarSesion}
            >
              Cerrar sesión
            </button>
          </>
        ) : currentPage === "login" ? (
          <Link to="/">Volver al inicio</Link>
        ) : (
          <NavLink className="login-nav-link" to="/login">Iniciar sesión</NavLink>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
