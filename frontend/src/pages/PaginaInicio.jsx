// Presenta la portada de la clínica y sus servicios destacados.

import treatmentPhoto from "../assets/tratamiento-facial.png";

import { Link } from "react-router-dom";
import { useRolUsuario } from "../hooks/useRolUsuario.js";

function PaginaInicio() {
  const rolUsuario = useRolUsuario();
  const sesionActiva = Boolean(rolUsuario);

  return (
    <div className="home-page">
      {/* Presentación principal de la clínica. */}
      <section className="home-hero" id="inicio" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">MEDICINA ESTÉTICA · CUIDADO PERSONAL</p>
          <h1 id="home-title">Belleza y bienestar, en armonía.</h1>
          <p className="hero-description">
            Te damos la bienvenida a Sublime Beauté. Conoce los tratamientos y
            opciones de atención de la clínica.
          </p>
          <div className="hero-actions">
            <Link className="hero-link hero-link-primary" to={sesionActiva ? "/servicios" : "/login"}>
              {sesionActiva ? "Explorar tratamientos" : "Iniciar sesión"}
            </Link>
            <a className="hero-link hero-link-secondary" href="#clinica">Conocer la clínica</a>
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

      {/* Resumen de las áreas principales de atención. */}
      <section
        className="services-section"
        id="tratamientos"
        aria-labelledby="services-title"
      >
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
            <h3>Atención profesional</h3>
            <p>Recibe atención estética en un entorno profesional y dedicado a tu bienestar.</p>
          </article>
          <article className="service-card">
            <span className="card-label">03</span>
            <h3>Citas</h3>
            <p>Organiza tus citas y consulta la información de cada visita.</p>
          </article>
        </div>
      </section>

      <div className="details-grid">
        {/* Información general de la clínica. */}
        <section className="clinic-section" id="clinica">
          <p className="eyebrow">LA CLÍNICA</p>
          <h2>Una experiencia de cuidado personal.</h2>
          <p>
            Sublime Beauté combina medicina estética, atención profesional y
            cuidado personal.
          </p>
        </section>
      </div>
    </div>
  );
}

export default PaginaInicio;
