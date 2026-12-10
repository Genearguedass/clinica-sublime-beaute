// Muestra el detalle y estado de un horario de atención.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { MensajeEstado } from "../components/ui/mensaje-estado.jsx";
import { obtenerHorarioPorId } from "../services/catalogosService.js";

function PaginaDetalleHorario() {
  const { id } = useParams();
  const [horario, setHorario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarHorario() {
      setCargando(true);
      setError("");
      try {
        const datos = await obtenerHorarioPorId(id);
        if (sigueActivo) setHorario(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarHorario();
    return () => { sigueActivo = false; };
  }, [id, intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="schedule-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · ATENCIÓN</p>
        <h1 id="schedule-detail-title">Detalle del horario</h1>
        <p>Consulta el horario general de atención del establecimiento.</p>
      </section>

      {cargando ? (
        <MensajeEstado>Cargando horario…</MensajeEstado>
      ) : error ? (
        <MensajeEstado tipo="error">
          <p>No se pudo cargar el horario: {error}</p>
          <button type="button" onClick={() => setIntento((actual) => actual + 1)}>
            Intentar de nuevo
          </button>
        </MensajeEstado>
      ) : horario ? (
        <Card className="mx-auto w-full max-w-2xl gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[var(--coffee)]">
              {horario.diaSemana?.nombre || "Día no disponible"}
            </h2>
            <Badge variant="secondary" className={horario.activo
              ? "border-transparent bg-[#e6f2e9] text-[#3c7350]"
              : "border-transparent bg-[#f5e8e6] text-[var(--rose-text)]"}>
              {horario.activo ? "Activo" : "Inactivo"}
            </Badge>
          </div>
          <p>Hora de apertura: <strong>{horario.horaInicio || "No disponible"}</strong></p>
          <p>Hora de cierre: <strong>{horario.horaFin || "No disponible"}</strong></p>
        </Card>
      ) : (
        <MensajeEstado tipo="vacio">No se encontró el horario solicitado.</MensajeEstado>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/horarios">Volver a horarios</Link>
      </Button>
    </div>
  );
}

export default PaginaDetalleHorario;
