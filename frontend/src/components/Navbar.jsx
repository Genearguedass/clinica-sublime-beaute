import clinicLogo from "../assets/logo-clinica.png";
import { Link, NavLink, useLocation } from "react-router-dom";

function Navbar({ modulePages }) {
  const { pathname } = useLocation();
  const currentPage = pathname === "/" ? "home" : pathname.split("/")[1];
  const moduloActivo = modulePages.some((page) =>
    pathname.startsWith(`/${page}`)
  );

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
        {currentPage !== "login" && (
          <>
            {/* Agrupa los módulos para mantener el menú compacto. */}
            <details className="module-nav relative">
              <summary className={moduloActivo ? "is-active" : ""}>
                Módulos
              </summary>
              <div className="module-menu">
                {modulePages.map((page) => (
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
          </>
        )}
        {currentPage === "login" ? (
          <Link to="/">Volver al inicio</Link>
        ) : (
          <NavLink className="login-nav-link" to="/login">Iniciar sesión</NavLink>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
