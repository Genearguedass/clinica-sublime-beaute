import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  colorEstadoCita,
  mostrarDuracionCita,
  mostrarFechaCita,
  mostrarMontoCita,
  obtenerNombreUsuario,
} from "../lib/citaUtils.js";
import { obtenerCitaPorId } from "../services/catalogosService.js";

function DatoCita({ etiqueta, children }) {
  return (
    <p>
      <span className="text-[var(--muted)]">{etiqueta}</span>
      <strong className="ml-2 text-[var(--coffee)]">{children || "No disponible"}</strong>
    </p>
  );
}

function PaginaDetalleCita() {
  const { id } = useParams();
  const [cita, setCita] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let sigueActivo = true;

    async function cargarCita() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerCitaPorId(id);
        if (sigueActivo) setCita(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarCita();

    return () => {
      sigueActivo = false;
    };
  }, [id]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="appointment-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · AGENDA</p>
        <h1 id="appointment-detail-title">Detalle de la cita</h1>
        <p>Consulta el horario, los participantes y el costo registrado.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando cita…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar la cita: {error}</p>
        </div>
      ) : cita ? (
        <Card className="employee-card mx-auto w-full max-w-3xl gap-4">
          <div className="employee-card-heading">
            <h2>Cita #{cita.id}</h2>
            <Badge className={colorEstadoCita(cita.estadoCita?.nombre)} variant="secondary">
              {cita.estadoCita?.nombre || "Sin estado"}
            </Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <DatoCita etiqueta="Fecha">{mostrarFechaCita(cita.fecha)}</DatoCita>
            <DatoCita etiqueta="Horario">{cita.horaInicio} – {cita.horaFin}</DatoCita>
            <DatoCita etiqueta="Cliente">{obtenerNombreUsuario(cita.cliente)}</DatoCita>
            <DatoCita etiqueta="Empleado">{obtenerNombreUsuario(cita.empleado?.usuario)}</DatoCita>
            <DatoCita etiqueta="Servicio">{cita.servicio?.nombre}</DatoCita>
            <DatoCita etiqueta="Duración">{mostrarDuracionCita(cita.duracionMinutos)}</DatoCita>
            <DatoCita etiqueta="Precio del servicio">{mostrarMontoCita(cita.precioServicio)}</DatoCita>
            <DatoCita etiqueta="Costo de adicionales">{mostrarMontoCita(cita.costoAdicionales)}</DatoCita>
            <DatoCita etiqueta="Costo total">{mostrarMontoCita(cita.costoTotal)}</DatoCita>
          </div>
          {cita.adicionales?.length > 0 && (
            <div className="employee-services">
              <h3>Servicios adicionales</h3>
              <ul>
                {cita.adicionales.map((adicional) => (
                  <li key={adicional.id}>{adicional.nombre}</li>
                ))}
              </ul>
            </div>
          )}
          {cita.observaciones && <p>Observaciones: {cita.observaciones}</p>}
          {cita.motivoCancelacion && <p>Motivo de cancelación: {cita.motivoCancelacion}</p>}
        </Card>
      ) : (
        <p className="services-message">No se encontró la cita solicitada.</p>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/citas">Volver a citas</Link>
      </Button>
    </div>
  );
}

export default PaginaDetalleCita;
