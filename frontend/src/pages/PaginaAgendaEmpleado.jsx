// Muestra la agenda propia del empleado para una fecha elegida.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { obtenerAgendaEmpleado, obtenerHorarios } from "../services/catalogosService.js";

function fechaLocalActual() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function obtenerNombre(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function nombreDia(fecha) {
  return new Intl.DateTimeFormat("es-CR", { weekday: "long" })
    .format(new Date(`${fecha}T00:00:00`))
    .toLocaleLowerCase("es");
}

function PaginaAgendaEmpleado() {
  const { id } = useParams();
  const [fecha, setFecha] = useState(fechaLocalActual);
  const [agenda, setAgenda] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!fecha) return undefined;

    let sigueActivo = true;

    async function cargarAgenda() {
      setCargando(true);
      setError("");

      try {
        const [datosAgenda, datosHorarios] = await Promise.all([
          obtenerAgendaEmpleado(id, fecha),
          obtenerHorarios(),
        ]);
        if (sigueActivo) {
          setAgenda(datosAgenda);
          setHorarios(datosHorarios);
        }
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarAgenda();

    return () => {
      sigueActivo = false;
    };
  }, [id, fecha, intento]);

  const horariosDelDia = horarios.filter((horario) =>
    horario.activo && horario.diaSemana?.nombre?.toLocaleLowerCase("es") === nombreDia(fecha)
  );

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="employee-agenda-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · EQUIPO</p>
        <h1 id="employee-agenda-title">Agenda del empleado</h1>
        <p>{agenda ? obtenerNombre(agenda.usuario) : "Consulta las citas y restricciones del día."}</p>
        <label className="mt-4 inline-flex flex-col gap-2 text-left text-sm">
          <span>Fecha de consulta</span>
          <input
            className="rounded-md border border-[var(--line)] bg-white px-3 py-2"
            type="date"
            value={fecha}
            onChange={(event) => {
              if (event.target.value) setFecha(event.target.value);
            }}
          />
        </label>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando agenda…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar la agenda: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : agenda ? (
        <div className="grid gap-4">
          <Card className="employee-card gap-3">
            <h2>Horario de atención · {nombreDia(fecha)}</h2>
            {horariosDelDia.length ? (
              <ul>
                {horariosDelDia.map((horario) => (
                  <li key={horario.id}>{horario.horaInicio} – {horario.horaFin}</li>
                ))}
              </ul>
            ) : (
              <p>No hay horario de atención registrado para este día.</p>
            )}
          </Card>

          <Card className="employee-card gap-3">
            <h2>Citas ocupadas</h2>
            {agenda.citas?.length ? (
              <ul className="grid gap-3">
                {agenda.citas.map((cita) => (
                  <li className="restriction-details" key={cita.id}>
                    <p><strong>{cita.horaInicio} – {cita.horaFin}</strong></p>
                    <p>{cita.servicio?.nombre || "Servicio no disponible"}</p>
                    <p>Cliente: {obtenerNombre(cita.cliente) || "No disponible"}</p>
                    <Badge variant="secondary">{cita.estadoCita?.nombre || "Estado no disponible"}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No hay citas registradas para esta fecha.</p>
            )}
          </Card>

          <Card className="employee-card gap-3">
            <h2>Restricciones</h2>
            {agenda.restricciones?.length ? (
              <ul className="grid gap-3">
                {agenda.restricciones.map((restriccion) => (
                  <li className="restriction-details" key={restriccion.id}>
                    <p><strong>{restriccion.tipoRestriccion?.nombre || "Restricción"}</strong></p>
                    <p>{restriccion.todoElDia
                      ? "Todo el día"
                      : `${restriccion.horaInicio || "Sin hora de inicio"} – ${restriccion.horaFin || "Sin hora de cierre"}`}</p>
                    <p>{restriccion.motivo || "No se indicó un motivo."}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No hay restricciones para esta fecha.</p>
            )}
          </Card>
        </div>
      ) : (
        <p className="services-message">No se encontró el empleado solicitado.</p>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to={`/empleados/${id}`}>Volver al detalle del empleado</Link>
      </Button>
    </div>
  );
}

export default PaginaAgendaEmpleado;
