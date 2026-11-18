import clinicLogo from "../assets/logo-clinica.png";

function Navbar({ currentPage, modulePages }) {
  return (
    <header className="site-header sticky top-0 z-[2] flex items-center justify-between gap-6">
      <a className="brand" href="#inicio" aria-label="Sublime Beauté, inicio">
        <span className="brand-logo-frame">
          <img className="brand-logo" src={clinicLogo} alt="" />
        </span>
        <span className="brand-copy">
          <span className="brand-name">SUBLIME BEAUTÉ</span>
          <span className="brand-tagline">Belleza y estética</span>
        </span>
      </a>
      <nav className="site-nav flex items-center gap-2" aria-label="Navegación principal">
        <a className={currentPage === "home" ? "is-active" : ""} href="#inicio">Inicio</a>
        {currentPage !== "login" && (
          <>
            {/* Agrupa los módulos para mantener el menú compacto. */}
            <details className="module-nav relative">
              <summary className={modulePages.includes(currentPage) ? "is-active" : ""}>
                Módulos
              </summary>
              <div className="module-menu">
                {modulePages.map((page) => (
                  <a
                    className={currentPage === page ? "is-active" : ""}
                    href={`#${page}`}
                    key={page}
                  >
                    {page.charAt(0).toUpperCase() + page.slice(1)}
                  </a>
                ))}
              </div>
            </details>
          </>
        )}
        {currentPage === "login" ? (
          <a href="#inicio">Volver al inicio</a>
        ) : (
          <a className="login-nav-link" href="#login">Iniciar sesión</a>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
