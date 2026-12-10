// Muestra el detalle de una restricción y a quién afecta.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  mostrarMotivoRestriccion,
  mostrarFechaRestriccion,
  obtenerDescripcionRestriccion,
  obtenerNombreEmpleado,
} from "../lib/restriccionUtils.js";
import { obtenerRestriccionPorId } from "../services/catalogosService.js";

function PaginaDetalleRestriccion() {
  const { id } = useParams();
  const [restriccion, setRestriccion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let sigueActivo = true;

    async function cargarRestriccion() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerRestriccionPorId(id);
        if (sigueActivo) setRestriccion(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarRestriccion();

    return () => {
      sigueActivo = false;
    };
  }, [id]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="restriction-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · ATENCIÓN</p>
        <h1 id="restriction-detail-title">Detalle de la restricción</h1>
        <p>Consulta a quién afecta el bloqueo y qué horario impide reservar.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando restricción…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar la restricción: {error}</p>
        </div>
      ) : restriccion ? (
        <Card className="employee-card mx-auto w-full max-w-3xl gap-3">
          <div className="employee-card-heading">
            <h2>{restriccion.tipoRestriccion?.nombre || "Restricción"}</h2>
            <Badge
              className={`service-status h-auto ${restriccion.activo ? "is-active" : "is-inactive"}`}
              variant="secondary"
            >
              {restriccion.activo ? "Activa" : "Inactiva"}
            </Badge>
          </div>
          <p className="restriction-explanation">{obtenerDescripcionRestriccion(restriccion)}</p>
          <p className="restriction-date">{mostrarFechaRestriccion(restriccion.fecha)}</p>
          <p className="schedule-time">
            {restriccion.todoElDia
              ? "Todo el día"
              : `${restriccion.horaInicio || "Hora no indicada"} – ${restriccion.horaFin || "Hora no indicada"}`}
          </p>
          <div className="restriction-details">
            <p><strong>Aplica a:</strong> {obtenerNombreEmpleado(restriccion.empleado)}</p>
            <p><strong>Motivo:</strong> {mostrarMotivoRestriccion(restriccion.motivo)}</p>
          </div>
        </Card>
      ) : (
        <p className="services-message">No se encontró la restricción solicitada.</p>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/restricciones">Volver a restricciones</Link>
      </Button>
    </div>
  );
}

export default PaginaDetalleRestriccion;
