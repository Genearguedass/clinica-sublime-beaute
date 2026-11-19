import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  mostrarDuracion,
  mostrarPrecio,
  obtenerImagenServicio,
} from "../lib/servicioUtils.js";
import { obtenerServicioPorId } from "../services/catalogosService.js";

function PaginaDetalleServicio() {
  const { id } = useParams();
  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let sigueActivo = true;

    async function cargarServicio() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerServicioPorId(id);
        if (sigueActivo) setServicio(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarServicio();

    return () => {
      sigueActivo = false;
    };
  }, [id]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="service-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="service-detail-title">Detalle del tratamiento</h1>
        <p>Consulta la información del servicio seleccionado.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando servicio…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar el servicio: {error}</p>
        </div>
      ) : servicio ? (
        <Card className="service-detail-card mx-auto w-full max-w-3xl flex-none gap-0 py-0 ring-0">
          <img
            className="service-detail-image"
            src={obtenerImagenServicio(servicio)}
            alt={`Imagen de ${servicio.nombre}`}
          />
          <div className="service-detail-content">
            <Badge
              className={`service-status h-auto ${servicio.activo ? "is-active" : "is-inactive"}`}
              variant="secondary"
            >
              {servicio.activo ? "Activo" : "Inactivo"}
            </Badge>
            <h2>{servicio.nombre}</h2>
            <p>{servicio.descripcion || "No hay descripción disponible."}</p>
            {servicio.especialidad?.nombre && (
              <p className="mt-3">Especialidad: {servicio.especialidad.nombre}</p>
            )}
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
      ) : (
        <p className="services-message">No se encontró el servicio solicitado.</p>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/servicios">Volver al catálogo</Link>
      </Button>
    </div>
  );
}

export default PaginaDetalleServicio;
