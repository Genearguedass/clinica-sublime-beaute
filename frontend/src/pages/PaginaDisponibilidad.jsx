// Consulta si un servicio, profesional y horario están disponibles.

import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog.jsx";
import { MensajeEstado } from "../components/ui/mensaje-estado.jsx";
import { consultarDisponibilidadCita, obtenerEmpleados, obtenerServicios } from "../services/catalogosService.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import { mostrarDuracion } from "../lib/servicioUtils.js";
import { mostrarFechaCita } from "../lib/citaUtils.js";
import { horaAMinutos, nombreDia } from "../lib/disponibilidadUtils.js";
import { obtenerAgendaDisponibilidadEmpleado, obtenerHorarios } from "../services/catalogosService.js";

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
  const [horarios, setHorarios] = useState([]);
  const [fecha, setFecha] = useState(fechaLocalHoy);
  const [horaInicio, setHoraInicio] = useState("");
  const [resultado, setResultado] = useState(null);
  const [resumenAbierto, setResumenAbierto] = useState(false);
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
  const horariosDelDia = horarios.filter((horario) => {
    const nombreHorario = horario.diaSemana?.nombre?.normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es");
    return horario.activo && nombreHorario === nombreDia(fecha);
  });

  // Carga catálogos, horarios y sesión para saber qué opciones puede consultar el usuario.
  useEffect(() => {
    let sigueActivo = true;

    async function cargarCatalogos() {
      setCargando(true);
      setError("");
      try {
        const [datosServicios, datosEmpleados, datosHorarios, usuario] = await Promise.all([
          obtenerServicios(),
          obtenerEmpleados(),
          obtenerHorarios(),
          consultarApi("/usuarios/perfil", obtenerTokenSesion()),
        ]);
        if (sigueActivo) {
          setServicios(datosServicios.filter((servicio) => servicio.activo));
          setEmpleados(datosEmpleados.filter((empleado) => empleado.activo));
          setHorarios(datosHorarios);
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

  // Quita únicamente el resultado anterior para poder consultar otra vez.
  const limpiarResultado = () => {
    setResultado(null);
    setError("");
    setResumenAbierto(false);
  };

  // Restablece todos los campos y el resultado de disponibilidad.
  const limpiarFormulario = () => {
    setServicioId("");
    setEmpleadoId("");
    setFecha(fechaLocalHoy());
    setHoraInicio("");
    setResultado(null);
    setError("");
    setResumenAbierto(false);
  };

  // Valida los campos y consulta al API si el intervalo se puede reservar.
  const consultarDisponibilidad = async (event) => {
    event.preventDefault();
    limpiarResultado();
    const mensajeValidacion = !servicioSeleccionado
      ? "Selecciona el servicio que quieres consultar."
      : !empleadoId
        ? "Selecciona un empleado asignado a ese servicio."
        : !fecha
          ? "Selecciona la fecha de la cita."
        : fecha < fechaLocalHoy()
          ? "La fecha seleccionada ya pasó. Elige hoy o una fecha futura."
          : !horaInicio
            ? "Selecciona la hora de inicio."
            : !horaFin
              ? `El servicio no puede finalizar después de medianoche. La hora ${horaInicio} más su duración excede el día.`
              : "";
    if (mensajeValidacion) {
      setError(mensajeValidacion);
      return;
    }

    setConsultando(true);
    try {
      const empleadoSeleccionado = empleadosDisponibles.find((empleado) => empleado.id === Number(empleadoId));
      const nombreEmpleado = [empleadoSeleccionado?.usuario?.nombre, empleadoSeleccionado?.usuario?.primerApellido]
        .filter(Boolean)
        .join(" ") || "el empleado seleccionado";
      const consulta = {
        servicio: servicioSeleccionado.nombre,
        empleado: nombreEmpleado,
        fecha,
        horaInicio,
        horaFin,
      };
      // El API confirma si el espacio está libre; la agenda ayuda a explicar por qué no lo está.
      const [respuesta, agenda] = await Promise.all([
        consultarDisponibilidadCita({
          empleadoId: Number(empleadoId),
          servicioId: Number(servicioId),
          fecha,
          horaInicio,
          horaFin,
        }),
        obtenerAgendaDisponibilidadEmpleado(Number(empleadoId), fecha).catch(() => null),
      ]);

      let detalle = respuesta.motivo || "El horario no está disponible.";
      const inicioSolicitado = horaAMinutos(horaInicio);
      const finSolicitado = horaAMinutos(horaFin);
      const restriccion = agenda?.restricciones?.find((item) => {
        if (item.todoElDia) return true;
        const inicioBloqueo = horaAMinutos(item.horaInicio);
        const finBloqueo = horaAMinutos(item.horaFin);
        return inicioBloqueo !== null && finBloqueo !== null && inicioSolicitado < finBloqueo && finSolicitado > inicioBloqueo;
      });

      if (!respuesta.disponible && horariosDelDia.length === 0) {
        detalle = `La clínica no tiene horario de atención el ${mostrarFechaCita(fecha)}.`;
      } else if (!respuesta.disponible && respuesta.cita) {
        detalle = `Se cruza con otra cita de ${respuesta.cita.horaInicio} a ${respuesta.cita.horaFin}${respuesta.cita.estadoCita?.nombre ? ` (${respuesta.cita.estadoCita.nombre})` : ""}.`;
      } else if (!respuesta.disponible && restriccion?.todoElDia) {
        detalle = `Hay una restricción para todo el día${restriccion.motivo ? `: ${restriccion.motivo}` : ""}.`;
      } else if (!respuesta.disponible && restriccion) {
        detalle = `Se cruza con una restricción de ${restriccion.horaInicio} a ${restriccion.horaFin}${restriccion.motivo ? `: ${restriccion.motivo}` : ""}.`;
      } else if (!respuesta.disponible && respuesta.motivo?.includes("fuera del horario de atención")) {
        const horariosOrdenados = [...horariosDelDia].sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
        const primerHorario = horariosOrdenados[0];
        const ultimoHorario = horariosOrdenados[horariosOrdenados.length - 1];
        const intervalosAtencion = horariosOrdenados
          .map((horario) => `${horario.horaInicio} a ${horario.horaFin}`)
          .join(" y ");
        if (horaInicio < primerHorario.horaInicio) {
          detalle = `La clínica abre a las ${primerHorario.horaInicio}. El horario solicitado empieza a las ${horaInicio}.`;
        } else if (horaFin > ultimoHorario.horaFin) {
          detalle = `La clínica cierra a las ${ultimoHorario.horaFin}. El servicio terminaría a las ${horaFin}, después del cierre.`;
        } else {
          detalle = `El intervalo solicitado, de ${horaInicio} a ${horaFin}, queda fuera de los períodos de atención: ${intervalosAtencion}.`;
        }
      }

      setResultado({ ...respuesta, consulta, detalle });
      setResumenAbierto(respuesta.disponible);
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
          <form className="login-form service-create-form" noValidate onSubmit={consultarDisponibilidad}>
            <div>
              <label htmlFor="availability-service">Servicio</label>
              <Select id="availability-service" required value={servicioId} onChange={(event) => {
                setServicioId(event.target.value);
                setEmpleadoId("");
                limpiarResultado();
              }}>
                <option value="">Selecciona un servicio</option>
                {servicios.map((servicio) => (
                  <option key={servicio.id} value={servicio.id}>{servicio.nombre}</option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="availability-employee">Empleado</label>
              <Select id="availability-employee" required value={empleadoId} disabled={!servicioId} onChange={(event) => {
                setEmpleadoId(event.target.value);
                limpiarResultado();
              }}>
                <option value="">Selecciona un empleado</option>
                {empleadosDisponibles.map((empleado) => (
                  <option key={empleado.id} value={empleado.id}>
                    {[empleado.usuario?.nombre, empleado.usuario?.primerApellido].filter(Boolean).join(" ")}
                  </option>
                ))}
              </Select>
              {servicioId && !empleadosDisponibles.length && (
                <p className="services-message">No hay empleados activos asignados a ese servicio.</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="availability-date">Fecha</label>
                <Input id="availability-date" type="date" min={fechaLocalHoy()} required value={fecha} onChange={(event) => {
                  setFecha(event.target.value);
                  limpiarResultado();
                }} />
              </div>
              <div>
                <label htmlFor="availability-time">Hora de inicio</label>
                <Input id="availability-time" type="time" required value={horaInicio} onChange={(event) => {
                  setHoraInicio(event.target.value);
                  limpiarResultado();
                }} />
              </div>
            </div>
            <p>Duración: <strong>{servicioSeleccionado ? mostrarDuracion(servicioSeleccionado.duracionMinutos) : "—"}</strong></p>
            <p>Hora de finalización: <strong>{horaFin || "—"}</strong></p>
            {error && <MensajeEstado tipo="error">{error}</MensajeEstado>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Button className="w-full" type="submit" disabled={consultando || cargando || !servicios.length}>
                {consultando ? "Consultando…" : "Consultar horario"}
              </Button>
              <Button className="w-full" type="button" variant="outline" onClick={limpiarFormulario} disabled={consultando}>
                Limpiar formulario
              </Button>
            </div>
          </form>
        </Card>
      )}

      {resultado && (!resultado.disponible || !resumenAbierto) && (
        <MensajeEstado tipo={resultado.disponible ? "exito" : "error"} className="mx-auto mt-5 max-w-2xl">
          <div className="grid gap-1">
            <p className="font-semibold">
              {resultado.disponible ? "El horario está disponible." : "El horario no está disponible."}
            </p>
            <p>
              {resultado.consulta.servicio} · {mostrarFechaCita(resultado.consulta.fecha)} · {resultado.consulta.horaInicio}–{resultado.consulta.horaFin} · {resultado.consulta.empleado}
            </p>
            {!resultado.disponible && <p>{resultado.detalle}</p>}
          </div>
        </MensajeEstado>
      )}

      <Dialog open={resumenAbierto} onOpenChange={setResumenAbierto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Horario disponible</DialogTitle>
            <DialogDescription>
              El horario está libre. Esta consulta no reserva la cita.
            </DialogDescription>
          </DialogHeader>
          {resultado?.consulta && (
            <dl className="grid gap-3 rounded-lg border border-[var(--line)] bg-[#fffdfa] p-4">
              <div>
                <dt className="text-sm text-[var(--muted)]">Servicio</dt>
                <dd className="font-medium text-[var(--coffee)]">{resultado.consulta.servicio}</dd>
              </div>
              <div>
                <dt className="text-sm text-[var(--muted)]">Profesional</dt>
                <dd className="font-medium text-[var(--coffee)]">{resultado.consulta.empleado}</dd>
              </div>
              <div>
                <dt className="text-sm text-[var(--muted)]">Fecha</dt>
                <dd className="font-medium text-[var(--coffee)]">{mostrarFechaCita(resultado.consulta.fecha)}</dd>
              </div>
              <div>
                <dt className="text-sm text-[var(--muted)]">Horario</dt>
                <dd className="font-medium text-[var(--coffee)]">{resultado.consulta.horaInicio}–{resultado.consulta.horaFin}</dd>
              </div>
            </dl>
          )}
          <DialogFooter>
            <Button type="button" onClick={limpiarFormulario}>Aceptar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PaginaDisponibilidad;
