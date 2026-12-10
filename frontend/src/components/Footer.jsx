// Muestra el pie de página compartido con información de contacto.

import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer mt-auto">
      {/* Presenta información de la clínica, enlaces y formas de contacto. */}
      <div className="site-footer-grid grid">
        <section className="site-footer-brand" aria-label="Acerca de la clínica">
          <h2>SUBLIME BEAUTÉ</h2>
          <p>Clínica de belleza y estética dedicada al cuidado personal y al bienestar.</p>
        </section>
        <nav className="site-footer-column" aria-label="Navegación del pie de página">
          <h3>Navegación</h3>
          <Link to="/">Inicio</Link>
          <Link to="/servicios">Servicios</Link>
          <Link to="/login">Iniciar sesión</Link>
        </nav>
        <section className="site-footer-column flex flex-col items-start">
          <h3>Contacto</h3>
          <a className="site-footer-contact" href="tel:+50688738222">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path
                d="M7.2 3.8 9.4 7l-1.5 1.7a14.3 14.3 0 0 0 7.4 7.4l1.7-1.5 3.2 2.2-.8 3a1.5 1.5 0 0 1-1.7 1.1A18.5 18.5 0 0 1 3.2 6.3a1.5 1.5 0 0 1 1.1-1.7l2.9-.8Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>+506 8873-8222</span>
          </a>
          <a className="site-footer-contact" href="mailto:sublimebeaute.citas@gmail.com">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <rect
                x="3.5"
                y="5.5"
                width="17"
                height="13"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <path
                d="m4.5 7 7.5 5.5L19.5 7"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>sublimebeaute.citas@gmail.com</span>
          </a>
        </section>
      </div>
      <div className="site-footer-bottom">
        <span>© 2026 Sublime Beauté. Todos los derechos reservados.</span>
        <span>Belleza y estética</span>
      </div>
    </footer>
  );
}

export default Footer;
