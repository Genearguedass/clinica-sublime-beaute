import clinicLogo from "./assets/logo-clinica.png";
import HomePage from "./pages/HomePage.jsx";

function App() {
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
          <a className="is-active" href="#inicio">Inicio</a>
          <a href="#tratamientos">Tratamientos</a>
          <a href="#especialidades">Especialidades</a>
          <a href="#contacto">Contacto</a>
        </nav>
      </header>
      <main className="main-content">
        <HomePage />
      </main>
      <footer className="site-footer">
        <span>SUBLIME BEAUTÉ</span>
        <span>Beauty &amp; Aesthetics</span>
      </footer>
    </div>
  );
}

export default App;
