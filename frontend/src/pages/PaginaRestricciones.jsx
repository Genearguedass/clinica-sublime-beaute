import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import {
  mostrarFechaRestriccion,
  obtenerNombreEmpleado,
} from "../lib/restriccionUtils.js";
import { obtenerRestricciones } from "../services/catalogosService.js";

function PaginaRestricciones() {
  const [restricciones, setRestricciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarRestricciones() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerRestricciones();
        if (sigueActivo) {
          setRestricciones(datos);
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

    cargarRestricciones();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="restrictions-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · ATENCIÓN</p>
        <h1 id="restrictions-title">Restricciones de horario</h1>
        <p>Consulta los cierres y bloqueos registrados para la clínica.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando restricciones…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar las restricciones: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : restricciones.length === 0 ? (
        <p className="services-message">No hay restricciones registradas por el momento.</p>
      ) : (
        <section className="services-catalog" aria-label="Restricciones registradas">
          {restricciones.map((restriccion, indice) => (
            <article className="service-detail-card" key={restriccion.id}>
              <div className="service-detail-content">
                <span className="service-detail-number">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                <span className={`service-status ${restriccion.activo ? "is-active" : "is-inactive"}`}>
                  {restriccion.activo ? "Activa" : "Inactiva"}
                </span>
                <h2>{restriccion.tipoRestriccion?.nombre || "Restricción"}</h2>
                <p className="restriction-date">{mostrarFechaRestriccion(restriccion.fecha)}</p>
                <p className="schedule-time">
                  {restriccion.todoElDia
                    ? "Todo el día"
                    : `${restriccion.horaInicio || "Hora no indicada"} – ${restriccion.horaFin || "Hora no indicada"}`}
                </p>
                <div className="restriction-details">
                  <p><strong>Aplica a:</strong> {obtenerNombreEmpleado(restriccion.empleado)}</p>
                  <p><strong>Motivo:</strong> {restriccion.motivo || "No se indicó un motivo."}</p>
                </div>
                <Button asChild className="mt-4" variant="outline">
                  <Link to={`/restricciones/${restriccion.id}`}>Ver detalle</Link>
                </Button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default PaginaRestricciones;
