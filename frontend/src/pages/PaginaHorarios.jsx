import { useEffect, useState } from "react";
import { obtenerHorarios } from "../services/catalogosService.js";

function PaginaHorarios() {
  const [horarios, setHorarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarHorarios() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerHorarios();
        if (sigueActivo) {
          setHorarios(datos);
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

    cargarHorarios();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="schedules-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · ATENCIÓN</p>
        <h1 id="schedules-title">Horarios de atención</h1>
        <p>Consulta los días y las horas de atención de la clínica.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando horarios…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los horarios: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : horarios.length === 0 ? (
        <p className="services-message">No hay horarios registrados por el momento.</p>
      ) : (
        <section className="services-catalog" aria-label="Horarios de atención registrados">
          {horarios.map((horario, indice) => (
            <article className="service-detail-card" key={horario.id}>
              <div className="service-detail-content">
                <span className="service-detail-number">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                <span className={`service-status ${horario.activo ? "is-active" : "is-inactive"}`}>
                  {horario.activo ? "Activo" : "Inactivo"}
                </span>
                <h2>{horario.diaSemana?.nombre || "Día no disponible"}</h2>
                <p className="schedule-time">
                  {horario.horaInicio} – {horario.horaFin}
                </p>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default PaginaHorarios;
