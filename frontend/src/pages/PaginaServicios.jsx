import { useEffect, useState } from "react";
import deepFacialCleansingPhoto from "../assets/limpieza-facial-profunda.png";
import radiofrequencyFacialPhoto from "../assets/radiofrecuencia-facial.png";
import relaxingMassagePhoto from "../assets/masaje-relajante.png";
import lymphaticDrainagePhoto from "../assets/drenaje-linfatico.png";
import bodyExfoliationPhoto from "../assets/exfoliacion-corporal.png";
import laserHairRemovalPhoto from "../assets/depilacion-laser.png";
import genericTreatmentPhoto from "../assets/tratamiento-facial.png";
import { Badge } from "../components/ui/badge.jsx";
import { Card } from "../components/ui/card.jsx";
import { obtenerUrlImagen } from "../services/api.js";
import { obtenerServicios } from "../services/catalogosService.js";

// Usa las imágenes elegidas mientras el registro del API no tenga una propia.
const imagenesPorServicio = {
  "limpieza facial profunda": deepFacialCleansingPhoto,
  "radiofrecuencia facial": radiofrequencyFacialPhoto,
  "masaje relajante": relaxingMassagePhoto,
  "drenaje linfático": lymphaticDrainagePhoto,
  "exfoliación corporal": bodyExfoliationPhoto,
  "depilación láser": laserHairRemovalPhoto,
};

function obtenerImagenServicio(servicio) {
  if (servicio.imagen) {
    return obtenerUrlImagen(servicio.imagen);
  }

  const nombre = servicio.nombre.toLocaleLowerCase("es");
  return imagenesPorServicio[nombre] || genericTreatmentPhoto;
}

function mostrarPrecio(precio) {
  const monto = Number(precio);

  if (!Number.isFinite(monto)) {
    return "No disponible";
  }

  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 0,
  }).format(monto);
}

function mostrarDuracion(minutos) {
  const duracion = Number(minutos);

  if (!Number.isFinite(duracion)) {
    return "No disponible";
  }

  if (duracion < 60) {
    return `${duracion} min`;
  }

  const horas = Math.floor(duracion / 60);
  const minutosRestantes = duracion % 60;
  return minutosRestantes ? `${horas} h ${minutosRestantes} min` : `${horas} h`;
}

function PaginaServicios() {
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarServicios() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerServicios();
        if (sigueActivo) {
          setServicios(datos);
        }
      } catch (errorConsulta) {
        if (sigueActivo) {
          setError(errorConsulta.message);
        }
      } finally {
        if (sigueActivo) {
          setCargando(false);
        }
      }
    }

    cargarServicios();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="services-page-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="services-page-title">Tratamientos para tu bienestar</h1>
        <p>Conoce las áreas de atención estética de nuestra clínica.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando servicios…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los servicios: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : servicios.length === 0 ? (
        <p className="services-message">No hay servicios registrados por el momento.</p>
      ) : (
        <section className="services-catalog" aria-label="Servicios de la clínica">
          {servicios.map((servicio, indice) => (
            <Card
              className="service-detail-card gap-0 py-0 ring-0"
              role="article"
              key={servicio.id}
            >
              <img
                className="service-detail-image"
                src={obtenerImagenServicio(servicio)}
                alt={`Imagen de ${servicio.nombre}`}
              />
              <div className="service-detail-content">
                <span className="service-detail-number">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                <Badge
                  className={`service-status h-auto ${servicio.activo ? "is-active" : "is-inactive"}`}
                  variant="secondary"
                >
                  {servicio.activo ? "Activo" : "Inactivo"}
                </Badge>
                <h2>{servicio.nombre}</h2>
                <p>{servicio.descripcion}</p>
                <div className="service-detail-facts">
                  <p>
                    <span>Precio base</span>
                    <strong>{mostrarPrecio(servicio.precioBase)}</strong>
                  </p>
                  <p>
                    <span>Duración</span>
                    <strong>{mostrarDuracion(servicio.duracionMinutos)}</strong>
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </section>
      )}

      <a className="services-back-link" href="#inicio">Volver al inicio</a>
    </div>
  );
}

export default PaginaServicios;
