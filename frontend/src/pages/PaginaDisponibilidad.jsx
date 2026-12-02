import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { MensajeEstado } from "../components/ui/mensaje-estado.jsx";
import { consultarDisponibilidadCita, obtenerEmpleados, obtenerServicios } from "../services/catalogosService.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import { mostrarDuracion } from "../lib/servicioUtils.js";

function fechaLocalHoy() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function calcularHoraFin(horaInicio, duracionMinutos) {
  if (!horaInicio || !duracionMinutos) return "";
  const [horas, minutos] = horaInicio.split(":").map(Number);
  const total = horas * 60 + minutos + Number(duracionMinutos);
  if (total >= 24 * 60) return "";
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function PaginaDisponibilidad() {
  const [servicios, setServicios] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [servicioId, setServicioId] = useState("");
  const [empleadoId, setEmpleadoId] = useState("");
  const [fecha, setFecha] = useState(fechaLocalHoy);
  const [horaInicio, setHoraInicio] = useState("");
  const [resultado, setResultado] = useState(null);
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  const servicioSeleccionado = servicios.find((servicio) => servicio.id === Number(servicioId));
  const empleadosDisponibles = useMemo(() => empleados.filter((empleado) =>
    empleado.activo &&
    empleado.servicios?.some((servicio) => servicio.id === Number(servicioId)) &&
    (usuarioActual?.rol?.nombre !== "Empleado" ||
      Number(empleado.id) === Number(usuarioActual.empleado?.id))
  ), [empleados, servicioId, usuarioActual]);
  const horaFin = calcularHoraFin(horaInicio, servicioSeleccionado?.duracionMinutos);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarCatalogos() {
      setCargando(true);
      setError("");
      try {
        const [datosServicios, datosEmpleados, usuario] = await Promise.all([
          obtenerServicios(),
          obtenerEmpleados(),
          consultarApi("/usuarios/perfil", obtenerTokenSesion()),
        ]);
        if (sigueActivo) {
          setServicios(datosServicios.filter((servicio) => servicio.activo));
          setEmpleados(datosEmpleados.filter((empleado) => empleado.activo));
          setUsuarioActual(usuario);
        }
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarCatalogos();
    return () => { sigueActivo = false; };
  }, [intento]);

  const limpiarResultado = () => {
    setResultado(null);
    setError("");
  };

  const consultarDisponibilidad = async (event) => {
    event.preventDefault();
    limpiarResultado();
    if (!servicioSeleccionado || !empleadoId || !fecha || !horaInicio || !horaFin) {
      setError("Completa el servicio, empleado, fecha y hora para consultar.");
      return;
    }

    setConsultando(true);
    try {
      const respuesta = await consultarDisponibilidadCita({
        empleadoId: Number(empleadoId),
        servicioId: Number(servicioId),
        fecha,
        horaInicio,
        horaFin,
      });
      setResultado(respuesta);
    } catch (errorConsulta) {
      setError(errorConsulta.message);
    } finally {
      setConsultando(false);
    }
  };

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="availability-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · AGENDA</p>
        <h1 id="availability-title">Consultar disponibilidad</h1>
        <p>Elige un servicio, un profesional y un horario para comprobar si está libre.</p>
      </section>

      {cargando ? (
        <MensajeEstado>Cargando servicios y empleados…</MensajeEstado>
      ) : error && !servicios.length && !empleados.length ? (
        <MensajeEstado tipo="error">
          <p>No se pudieron cargar los datos: {error}</p>
          <button type="button" onClick={() => setIntento((actual) => actual + 1)}>
            Intentar de nuevo
          </button>
        </MensajeEstado>
      ) : !servicios.length ? (
        <MensajeEstado tipo="vacio">No hay servicios activos para consultar.</MensajeEstado>
      ) : (
        <Card className="mx-auto w-full max-w-2xl gap-5 p-6">
          <form className="login-form service-create-form" onSubmit={consultarDisponibilidad}>
            <div>
              <label htmlFor="availability-service">Servicio</label>
              <select id="availability-service" required value={servicioId} onChange={(event) => {
                setServicioId(event.target.value);
                setEmpleadoId("");
                limpiarResultado();
              }}>
                <option value="">Selecciona un servicio</option>
                {servicios.map((servicio) => (
                  <option key={servicio.id} value={servicio.id}>{servicio.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="availability-employee">Empleado</label>
              <select id="availability-employee" required value={empleadoId} disabled={!servicioId} onChange={(event) => {
                setEmpleadoId(event.target.value);
                limpiarResultado();
              }}>
                <option value="">Selecciona un empleado</option>
                {empleadosDisponibles.map((empleado) => (
                  <option key={empleado.id} value={empleado.id}>
                    {[empleado.usuario?.nombre, empleado.usuario?.primerApellido].filter(Boolean).join(" ")}
                  </option>
                ))}
              </select>
              {servicioId && !empleadosDisponibles.length && (
                <p className="services-message">No hay empleados activos asignados a ese servicio.</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="availability-date">Fecha</label>
                <input id="availability-date" type="date" min={fechaLocalHoy()} required value={fecha} onChange={(event) => {
                  setFecha(event.target.value);
                  limpiarResultado();
                }} />
              </div>
              <div>
                <label htmlFor="availability-time">Hora de inicio</label>
                <input id="availability-time" type="time" required value={horaInicio} onChange={(event) => {
                  setHoraInicio(event.target.value);
                  limpiarResultado();
                }} />
              </div>
            </div>
            <p>Duración: <strong>{servicioSeleccionado ? mostrarDuracion(servicioSeleccionado.duracionMinutos) : "—"}</strong></p>
            <p>Hora de finalización: <strong>{horaFin || "—"}</strong></p>
            {error && <MensajeEstado tipo="error">{error}</MensajeEstado>}
            <Button type="submit" disabled={consultando || cargando || !servicios.length}>
              {consultando ? "Consultando…" : "Consultar horario"}
            </Button>
          </form>
        </Card>
      )}

      {resultado && (
        <MensajeEstado tipo={resultado.disponible ? "exito" : "error"} className="mx-auto mt-5 max-w-2xl">
          {resultado.motivo || (resultado.disponible ? "El horario está disponible." : "El horario no está disponible.")}
        </MensajeEstado>
      )}
    </div>
  );
}

export default PaginaDisponibilidad;
