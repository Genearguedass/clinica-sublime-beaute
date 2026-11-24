import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Card } from "../components/ui/card.jsx";
import { Button } from "../components/ui/button.jsx";
import {
  mostrarDuracion,
  mostrarPrecio,
  obtenerImagenServicio,
} from "../lib/servicioUtils.js";
import { obtenerServicios } from "../services/catalogosService.js";
import { useRolUsuario } from "../hooks/useRolUsuario.js";

function PaginaServicios() {
  const location = useLocation();
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const rol = useRolUsuario();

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
        {rol === "Administrador" && (
          <Button asChild className="mt-5">
            <Link to="/servicios/nuevo">Crear servicio</Link>
          </Button>
        )}
      </section>

      {location.state?.mensajeExito && (
        <p className="register-feedback" role="status">
          {location.state.mensajeExito}
        </p>
      )}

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
                <Button
                  className="mt-4 cursor-pointer"
                  variant="outline"
                  asChild
                >
                  <Link to={`/servicios/${servicio.id}`}>Ver detalle</Link>
                </Button>
              </div>
            </Card>
          ))}
        </section>
      )}

      <Link className="services-back-link" to="/">Volver al inicio</Link>
    </div>
  );
}

export default PaginaServicios;
