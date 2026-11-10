import treatmentPhoto from "../assets/tratamiento-facial.png";

function HomePage() {
  return (
    <div className="home-page">
      <section className="home-hero" id="inicio" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">MEDICINA ESTÉTICA · CUIDADO PERSONAL</p>
          <h1 id="home-title">Belleza y bienestar, en armonía.</h1>
          <p className="hero-description">
            Te damos la bienvenida a Sublime Beauté. Conoce los tratamientos,
            especialidades y opciones de atención de la clínica.
          </p>
          <div className="hero-actions">
            <a className="hero-link hero-link-primary" href="#tratamientos">Explorar tratamientos</a>
            <a className="hero-link hero-link-secondary" href="#especialidades">Ver especialidades</a>
          </div>
        </div>
        <div className="hero-visual">
          <img
            className="hero-image"
            src={treatmentPhoto}
            alt="Profesional realizando un tratamiento facial a una paciente"
          />
        </div>
      </section>

      <section className="services-section" id="tratamientos" aria-labelledby="services-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SUBLIME BEAUTÉ</p>
            <h2 id="services-title">Tratamientos destacados</h2>
          </div>
          <p>Medicina estética y cuidado personal enfocados en tu bienestar.</p>
        </div>
        <div className="service-cards">
          <article className="service-card">
            <span className="card-label">01</span>
            <h3>Tratamientos</h3>
            <p>Explora opciones de atención estética según tus necesidades.</p>
          </article>
          <article className="service-card">
            <span className="card-label">02</span>
            <h3>Especialidades</h3>
            <p>Conoce las áreas de atención y al equipo profesional de la clínica.</p>
          </article>
          <article className="service-card">
            <span className="card-label">03</span>
            <h3>Citas</h3>
            <p>Organiza tus citas y consulta la información de cada visita.</p>
          </article>
        </div>
      </section>

      <div className="details-grid">
        <section className="clinic-section" id="especialidades">
          <p className="eyebrow">LA CLÍNICA</p>
          <h2>Una experiencia de cuidado personal.</h2>
        <p>Sublime Beauté combina medicina estética, atención profesional y cuidado personal.</p>
        </section>

        <section className="contact-section" id="contacto">
          <p className="eyebrow">INFORMACIÓN</p>
          <h2>Contáctanos</h2>
          <div className="contact-details">
            <p>
              <span className="contact-field-label">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <path d="M7.2 3.8 9.4 7l-1.5 1.7a14.3 14.3 0 0 0 7.4 7.4l1.7-1.5 3.2 2.2-.8 3a1.5 1.5 0 0 1-1.7 1.1A18.5 18.5 0 0 1 3.2 6.3a1.5 1.5 0 0 1 1.1-1.7l2.9-.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Teléfono
              </span>
              <a href="tel:+50688738222">+506 8873-8222</a>
            </p>
            <p>
              <span className="contact-field-label">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
                  <path d="m4.5 7 7.5 5.5L19.5 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Correo
              </span>
              <a href="mailto:sublimebeaute.citas@gmail.com">sublimebeaute.citas@gmail.com</a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default HomePage;
