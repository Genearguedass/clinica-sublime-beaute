import { useEffect, useState } from "react";
import clinicLogo from "./assets/logo-clinica.png";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";

function App() {
  const [isLoginPage, setIsLoginPage] = useState(() => window.location.hash === "#login");

  useEffect(() => {
    const updatePage = () => setIsLoginPage(window.location.hash === "#login");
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
            <span className="brand-tagline">Beauty &amp; Aesthetics</span>
          </span>
        </a>
        <nav className="site-nav" aria-label="Navegación principal">
          <a className={!isLoginPage ? "is-active" : ""} href="#inicio">Inicio</a>
          {!isLoginPage && <>
            <a href="#tratamientos">Tratamientos</a>
            <a href="#especialidades">Especialidades</a>
            <a href="#contacto">Contacto</a>
          </>}
          {isLoginPage
            ? <a href="#inicio">Volver al inicio</a>
            : <a className="login-nav-link" href="#login">Iniciar sesión</a>}
        </nav>
      </header>
      <main className={`main-content${isLoginPage ? " login-main-content" : ""}`}>
        {isLoginPage ? <LoginPage /> : <HomePage />}
      </main>
      <footer className="site-footer">
        <span>SUBLIME BEAUTÉ</span>
        <span>Beauty &amp; Aesthetics</span>
      </footer>
    </div>
  );
}

export default App;
