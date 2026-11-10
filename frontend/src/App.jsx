import { useEffect, useState } from "react";
import clinicLogo from "./assets/logo-clinica.png";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";

function App() {
  const getPage = () => {
    if (window.location.hash === "#login") return "login";
    if (window.location.hash === "#servicios") return "services";
    return "home";
  };
  const [currentPage, setCurrentPage] = useState(getPage);

  useEffect(() => {
    const updatePage = () => setCurrentPage(getPage());
    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Sublime Beauté, inicio">
          <span className="brand-logo-frame">
            <img className="brand-logo" src={clinicLogo} alt="" />
          </span>
          <span className="brand-copy">
            <span className="brand-name">SUBLIME BEAUTÉ</span>
            <span className="brand-tagline">Belleza y estética</span>
          </span>
        </a>
        <nav className="site-nav" aria-label="Navegación principal">
          <a className={currentPage === "home" ? "is-active" : ""} href="#inicio">Inicio</a>
          {currentPage !== "login" && <>
            <a className={currentPage === "services" ? "is-active" : ""} href="#servicios">Tratamientos</a>
            <a href="#especialidades">Especialidades</a>
            <a href="#contacto">Contacto</a>
          </>}
          {currentPage === "login"
            ? <a href="#inicio">Volver al inicio</a>
            : <a className="login-nav-link" href="#login">Iniciar sesión</a>}
        </nav>
      </header>
      <main className={`main-content${currentPage === "login" ? " login-main-content" : ""}`}>
        {currentPage === "login" ? <LoginPage /> : currentPage === "services" ? <ServicesPage /> : <HomePage />}
      </main>
      <footer className="site-footer">
        <span>SUBLIME BEAUTÉ</span>
        <span>Belleza y estética</span>
      </footer>
    </div>
  );
}

export default App;
