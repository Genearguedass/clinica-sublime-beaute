import deepFacialCleansingPhoto from "../assets/limpieza-facial-profunda.png";
import radiofrequencyFacialPhoto from "../assets/radiofrecuencia-facial.png";
import relaxingMassagePhoto from "../assets/masaje-relajante.png";
import lymphaticDrainagePhoto from "../assets/drenaje-linfatico.png";
import bodyExfoliationPhoto from "../assets/exfoliacion-corporal.png";
import laserHairRemovalPhoto from "../assets/depilacion-laser.png";

// Tratamientos que se muestran en el catálogo visual.
const serviceAreas = [
  {
    number: "01",
    title: "Limpieza facial profunda",
    description: "Limpieza y cuidado facial en un espacio clínico y profesional.",
    image: deepFacialCleansingPhoto,
    imageAlt: "Profesional aplicando una mascarilla durante una limpieza facial profunda.",
  },
  {
    number: "02",
    title: "Radiofrecuencia facial",
    description: "Tratamiento facial realizado con un equipo de radiofrecuencia.",
    image: radiofrequencyFacialPhoto,
    imageAlt: "Profesional aplicando radiofrecuencia en el rostro de una paciente.",
  },
  {
    number: "03",
    title: "Masaje relajante",
    description: "Masaje corporal en un ambiente tranquilo para disfrutar de un momento de relajación.",
    image: relaxingMassagePhoto,
    imageAlt: "Profesional realizando un masaje relajante en la espalda de una paciente.",
  },
  {
    number: "04",
    title: "Drenaje linfático",
    description: "Masaje corporal con movimientos suaves y rítmicos en un entorno profesional.",
    image: lymphaticDrainagePhoto,
    imageAlt: "Profesional realizando un masaje de drenaje linfático en el abdomen de una paciente.",
  },
  {
    number: "05",
    title: "Exfoliación corporal",
    description: "Tratamiento corporal con exfoliación en un entorno de cuidado y bienestar.",
    image: bodyExfoliationPhoto,
    imageAlt: "Profesional aplicando un exfoliante en la espalda de un paciente.",
  },
  {
    number: "06",
    title: "Depilación láser",
    description: "Tratamiento estético realizado con equipo láser en un entorno profesional.",
    image: laserHairRemovalPhoto,
    imageAlt: "Profesional aplicando un equipo de depilación láser en la axila de una paciente.",
  },
];

function ServicesPage() {
  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="services-page-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="services-page-title">Tratamientos para tu bienestar</h1>
        <p>Conoce las áreas de atención estética de nuestra clínica.</p>
      </section>

      {/* Cada tratamiento se presenta con su imagen y descripción. */}
      <section className="services-catalog" aria-label="Áreas de servicio">
        {serviceAreas.map((service) => (
          <article className="service-detail-card" key={service.number}>
            <img
              className="service-detail-image"
              src={service.image}
              alt={service.imageAlt}
            />
            <div className="service-detail-content">
              <span className="service-detail-number">{service.number}</span>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              <div className="service-detail-facts">
                <p>
                  <span>Precio base</span>
                  <strong>Consultar</strong>
                </p>
                <p>
                  <span>Duración</span>
                  <strong>Consultar</strong>
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      <a className="services-back-link" href="#inicio">Volver al inicio</a>
    </div>
  );
}

export default ServicesPage;
