import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import {
  mostrarDuracion,
  mostrarPrecio,
} from "../lib/servicioUtils.js";
import {
  crearCita,
  consultarDisponibilidadCita,
  obtenerAgendaEmpleado,
  obtenerEmpleados,
  obtenerEstadosCita,
  obtenerHorarios,
  obtenerRestricciones,
  obtenerServicios,
  obtenerServiciosAdicionales,
  obtenerUsuariosPorRol,
} from "../services/catalogosService.js";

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
  const totalMinutos = horas * 60 + minutos + duracionMinutos;
  if (totalMinutos >= 24 * 60) return "";
  return `${String(Math.floor(totalMinutos / 60)).padStart(2, "0")}:${String(totalMinutos % 60).padStart(2, "0")}`;
}

function horaAMinutos(hora) {
  if (!hora) return null;
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
}

function minutosAHora(minutos) {
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
}

function nombreDia(fecha) {
  return new Intl.DateTimeFormat("es-CR", { weekday: "long" })
    .format(new Date(`${fecha}T12:00:00`))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function nombreUsuario(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function PaginaCalculoCita() {
  const navigate = useNavigate();
  const [servicios, setServicios] = useState([]);
  const [adicionales, setAdicionales] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [estadoPendiente, setEstadoPendiente] = useState(null);
  const [usuarioCreador, setUsuarioCreador] = useState(null);
  const [agendaDia, setAgendaDia] = useState(null);
  const [horariosAtencion, setHorariosAtencion] = useState([]);
  const [restriccionesDia, setRestriccionesDia] = useState([]);
  const [estadoDisponibilidad, setEstadoDisponibilidad] = useState({
    cargando: false,
    error: "",
    disponible: false,
  });
  const [intentoDisponibilidad, setIntentoDisponibilidad] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setErrorCatalogos] = useState("");
  const [errorAcceso, setErrorAcceso] = useState(false);
  const [intento, setIntento] = useState(0);
  const token = obtenerTokenSesion();
  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    setError: setErrorFormulario,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      clienteId: "",
      servicioId: "",
      empleadoId: "",
      fecha: "",
      horaInicio: "",
      adicionalIds: [],
      observaciones: "",
    },
  });

  const servicioId = watch("servicioId");
  const servicioSeleccionado = servicios.find(
    (servicio) => servicio.id === Number(servicioId)
  );
  const adicionalesSeleccionados = watch("adicionalIds", []);
  const costoAdicionales = adicionales
    .filter((adicional) => adicionalesSeleccionados.includes(adicional.id))
    .reduce((total, adicional) => total + Number(adicional.precio), 0);
  const costoTotal = servicioSeleccionado
    ? Number(servicioSeleccionado.precioBase) + costoAdicionales
    : null;
  const empleadosDisponibles = useMemo(
    () => empleados.filter((empleado) =>
      empleado.activo && empleado.servicios?.some((servicio) => servicio.id === Number(servicioId))
    ),
    [empleados, servicioId]
  );
  const empleadoId = watch("empleadoId");
  const fecha = watch("fecha");
  const horaInicio = watch("horaInicio");
  const horaFin = calcularHoraFin(horaInicio, servicioSeleccionado?.duracionMinutos);

  const horariosDelDia = useMemo(() => {
    if (!fecha) return [];
    const dia = nombreDia(fecha);
    return horariosAtencion.filter((horario) =>
      horario.activo && horario.diaSemana?.nombre?.normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es") === dia
    );
  }, [fecha, horariosAtencion]);

  const citasOcupadas = useMemo(() =>
    (agendaDia?.citas || []).filter((cita) =>
      cita.estadoCita?.bloqueaDisponibilidad !== false
    ), [agendaDia]);

  const horariosDisponibles = useMemo(() => {
    if (!servicioSeleccionado || !agendaDia || !fecha || !empleadoId) return [];
    const duracion = Number(servicioSeleccionado.duracionMinutos);
    const ahora = new Date();
    const minutoActual = ahora.getHours() * 60 + ahora.getMinutes();
    const esHoy = fecha === fechaLocalHoy();
    const bloqueos = [
      ...citasOcupadas.map((cita) => ({
        inicio: horaAMinutos(cita.horaInicio),
        fin: horaAMinutos(cita.horaFin),
      })),
      ...restriccionesDia.map((restriccion) => ({
        inicio: restriccion.todoElDia ? 0 : horaAMinutos(restriccion.horaInicio),
        fin: restriccion.todoElDia ? 24 * 60 : horaAMinutos(restriccion.horaFin),
      })),
    ];
    const disponibles = [];

    for (const horario of horariosDelDia) {
      const inicioHorario = horaAMinutos(horario.horaInicio);
      const finHorario = horaAMinutos(horario.horaFin);
      if (inicioHorario === null || finHorario === null) continue;
      let inicio = Math.ceil(inicioHorario / 15) * 15;

      while (inicio + duracion <= finHorario) {
        const fin = inicio + duracion;
        const ocupado = bloqueos.some((bloqueo) =>
          bloqueo.inicio !== null && bloqueo.fin !== null &&
          inicio < bloqueo.fin && fin > bloqueo.inicio
        );
        if (!ocupado && (!esHoy || inicio > minutoActual)) {
          disponibles.push(minutosAHora(inicio));
        }
        inicio += 15;
      }
    }

    return [...new Set(disponibles)];
  }, [agendaDia, citasOcupadas, empleadoId, fecha, horariosDelDia, restriccionesDia, servicioSeleccionado]);

  const horaSeleccionadaDisponible = horariosDisponibles.includes(horaInicio);

  useEffect(() => {
    setValue("horaInicio", "");
  }, [empleadoId, fecha, setValue]);

  useEffect(() => {
    if (horaInicio && !horariosDisponibles.includes(horaInicio)) {
      setValue("horaInicio", "");
    }
  }, [horaInicio, horariosDisponibles, setValue]);

  useEffect(() => {
    if (!empleadoId || !fecha) {
      setAgendaDia(null);
      setHorariosAtencion([]);
      setRestriccionesDia([]);
      setEstadoDisponibilidad({ cargando: false, error: "", disponible: false });
      return undefined;
    }

    let sigueActivo = true;
    setEstadoDisponibilidad({ cargando: true, error: "", disponible: false });

    async function consultarDisponibilidad() {
      try {
        const [agenda, horarios, restricciones] = await Promise.all([
          obtenerAgendaEmpleado(empleadoId, fecha),
          obtenerHorarios(),
          obtenerRestricciones(),
        ]);
        if (!sigueActivo) return;

        const restriccionesAplicables = restricciones.filter((restriccion) =>
          restriccion.activo && restriccion.fecha === fecha &&
          (restriccion.empleadoId === null || restriccion.empleadoId === undefined ||
            Number(restriccion.empleadoId) === Number(empleadoId))
        );
        setAgendaDia(agenda);
        setHorariosAtencion(horarios);
        setRestriccionesDia(restriccionesAplicables);
        setEstadoDisponibilidad({ cargando: false, error: "", disponible: true });
      } catch (errorConsulta) {
        if (!sigueActivo) return;
        setAgendaDia(null);
        setHorariosAtencion([]);
        setRestriccionesDia([]);
        setEstadoDisponibilidad({ cargando: false, error: errorConsulta.message, disponible: false });
      }
    }

    consultarDisponibilidad();
    return () => { sigueActivo = false; };
  }, [empleadoId, fecha, intentoDisponibilidad]);

  useEffect(() => {
    if (empleadoId && !empleadosDisponibles.some(
      (empleado) => empleado.id === Number(empleadoId)
    )) {
      setValue("empleadoId", "");
    }
  }, [empleadoId, empleadosDisponibles, setValue]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarCatalogos() {
      setCargando(true);
      setErrorCatalogos("");
      setErrorAcceso(false);

      if (!token) {
        setErrorAcceso(true);
        setErrorCatalogos("Inicia sesión con una cuenta de Administrador o Empleado para registrar una cita.");
        setCargando(false);
        return;
      }

      try {
        const [datosServicios, datosAdicionales, datosClientes, datosEmpleados, estados, usuario] = await Promise.all([
          obtenerServicios(),
          obtenerServiciosAdicionales(),
          obtenerUsuariosPorRol("Cliente"),
          obtenerEmpleados(),
          obtenerEstadosCita(),
          consultarApi("/usuarios/perfil", token),
        ]);
        if (sigueActivo) {
          setServicios(datosServicios.filter((servicio) => servicio.activo));
          setAdicionales(datosAdicionales.filter((adicional) => adicional.activo));
          setClientes(datosClientes.filter((cliente) => cliente.activo));
          setEmpleados(datosEmpleados.filter((empleado) => empleado.activo));
          setEstadoPendiente(estados.find((estado) => estado.nombre === "Pendiente") || null);
          setUsuarioCreador(usuario);

          if (!["Administrador", "Empleado"].includes(usuario.rol?.nombre)) {
            setErrorAcceso(true);
            setErrorCatalogos("Solo el personal de la clínica puede registrar una cita.");
          }
        }
      } catch (errorConsulta) {
        if (sigueActivo) setErrorCatalogos(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarCatalogos();

    return () => {
      sigueActivo = false;
    };
  }, [intento, token]);

  const onSubmit = async (datos) => {
    clearErrors("root.server");
    if (!estadoDisponibilidad.disponible || !horaSeleccionadaDisponible) {
      setErrorFormulario("root.server", {
        type: "validate",
        message: "Selecciona un horario disponible para continuar.",
      });
      return;
    }
    if (!servicioSeleccionado || !horaFin || !estadoPendiente || !usuarioCreador) {
      setErrorFormulario("root.server", {
        type: "validate",
        message: "Revisa los datos de la cita y la duración antes de continuar.",
      });
      return;
    }

    const adicionalesSeleccionados = adicionales.filter((adicional) =>
      datos.adicionalIds.includes(adicional.id)
    );
    const costoAdicionalesActual = adicionalesSeleccionados
      .reduce((total, adicional) => total + Number(adicional.precio), 0);

    try {
      const disponibilidadActual = await consultarDisponibilidadCita({
        empleadoId: Number(datos.empleadoId),
        servicioId: Number(datos.servicioId),
        fecha: datos.fecha,
        horaInicio: datos.horaInicio,
        horaFin,
      });

      if (!disponibilidadActual.disponible) {
        const mensaje = disponibilidadActual.motivo || "El horario dejó de estar disponible. Selecciona otro horario.";
        setEstadoDisponibilidad({ cargando: false, error: mensaje, disponible: false });
        setErrorFormulario("root.server", { type: "validate", message: mensaje });
        setIntentoDisponibilidad((actual) => actual + 1);
        return;
      }

      await crearCita({
        clienteId: Number(datos.clienteId),
        empleadoId: Number(datos.empleadoId),
        servicioId: Number(datos.servicioId),
        estadoCitaId: estadoPendiente.id,
        creadoPorUsuarioId: usuarioCreador.id,
        fecha: datos.fecha,
        horaInicio: datos.horaInicio,
        horaFin,
        duracionMinutos: servicioSeleccionado.duracionMinutos,
        precioServicio: Number(servicioSeleccionado.precioBase),
        costoAdicionales: costoAdicionalesActual,
        costoTotal: Number(servicioSeleccionado.precioBase) + costoAdicionalesActual,
        observaciones: datos.observaciones.trim() || null,
        adicionalIds: datos.adicionalIds,
      });
      navigate("/citas", {
        state: { mensajeExito: "Cita registrada correctamente." },
      });
    } catch (errorCreacion) {
      setErrorFormulario("root.server", {
        type: "server",
        message: errorCreacion.message,
      });
    }
  };

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="appointment-calculation-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · AGENDA</p>
        <h1 id="appointment-calculation-title">Registrar una cita</h1>
        <p>Selecciona cliente, tratamiento, profesional y horario. El costo y la duración se calculan automáticamente.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando servicios…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los datos para la cita: {error}</p>
          {errorAcceso
            ? <Link to="/login">Ir a iniciar sesión</Link>
            : <button type="button" onClick={() => setIntento(intento + 1)}>Intentar de nuevo</button>}
        </div>
      ) : servicios.length === 0 ? (
        <p className="services-message">No hay servicios activos para calcular una cita.</p>
      ) : (
        <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
          <form
            className="login-form service-create-form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label htmlFor="appointment-client">
                Cliente <span className="register-required">*</span>
              </label>
              <select
                id="appointment-client"
                aria-required="true"
                aria-invalid={Boolean(errors.clienteId)}
                {...register("clienteId", {
                  required: "Selecciona un cliente.",
                  setValueAs: (valor) => Number(valor),
                  validate: (valor) => valor > 0 || "Selecciona un cliente válido.",
                })}
              >
                <option value="">Selecciona un cliente</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {nombreUsuario(cliente)} · {cliente.correo}
                  </option>
                ))}
              </select>
              {errors.clienteId && <p className="register-field-error" role="alert">{errors.clienteId.message}</p>}
              {clientes.length === 0 && <p className="services-message">No hay clientes activos registrados.</p>}
            </div>

            <div>
              <label htmlFor="appointment-service">
                Servicio principal <span className="register-required">*</span>
              </label>
              <select
                id="appointment-service"
                aria-required="true"
                aria-invalid={Boolean(errors.servicioId)}
                {...register("servicioId", {
                  required: "Selecciona un servicio principal.",
                  setValueAs: (valor) => Number(valor),
                  validate: (valor) => valor > 0 || "Selecciona un servicio válido.",
                })}
              >
                <option value="">Selecciona un servicio</option>
                {servicios.map((servicio) => (
                  <option key={servicio.id} value={servicio.id}>
                    {servicio.nombre}
                  </option>
                ))}
              </select>
              {errors.servicioId && (
                <p className="register-field-error" role="alert">{errors.servicioId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="appointment-employee">
                Empleado <span className="register-required">*</span>
              </label>
              <select
                id="appointment-employee"
                disabled={!servicioSeleccionado}
                aria-required="true"
                aria-invalid={Boolean(errors.empleadoId)}
                {...register("empleadoId", {
                  required: "Selecciona un empleado.",
                  setValueAs: (valor) => Number(valor),
                  validate: (valor) => valor > 0 || "Selecciona un empleado válido.",
                })}
              >
                <option value="">{servicioSeleccionado ? "Selecciona un empleado" : "Primero selecciona un servicio"}</option>
                {empleadosDisponibles.map((empleado) => (
                  <option key={empleado.id} value={empleado.id}>
                    {nombreUsuario(empleado.usuario)}
                  </option>
                ))}
              </select>
              {errors.empleadoId && <p className="register-field-error" role="alert">{errors.empleadoId.message}</p>}
              {servicioSeleccionado && empleadosDisponibles.length === 0 && (
                <p className="services-message">No hay empleados activos asignados a este servicio.</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="appointment-date">Fecha <span className="register-required">*</span></label>
                <input
                  id="appointment-date"
                  type="date"
                  min={fechaLocalHoy()}
                  aria-required="true"
                  aria-invalid={Boolean(errors.fecha)}
                  {...register("fecha", { required: "Selecciona una fecha." })}
                />
                {errors.fecha && <p className="register-field-error" role="alert">{errors.fecha.message}</p>}
              </div>
              <div>
                <label htmlFor="appointment-time">Hora de inicio <span className="register-required">*</span></label>
                <select
                  id="appointment-time"
                  disabled={!servicioSeleccionado || !empleadoId || !fecha || estadoDisponibilidad.cargando || !estadoDisponibilidad.disponible || horariosDisponibles.length === 0}
                  aria-required="true"
                  aria-invalid={Boolean(errors.horaInicio)}
                  {...register("horaInicio", {
                    required: "Selecciona una hora de inicio.",
                    validate: (valor) => !valor || horariosDisponibles.includes(valor) || "Ese horario ya no está disponible.",
                  })}
                >
                  <option value="">
                    {!empleadoId || !fecha ? "Selecciona empleado y fecha" : estadoDisponibilidad.cargando ? "Consultando disponibilidad…" : horariosDisponibles.length ? "Selecciona un horario disponible" : "No hay horarios disponibles"}
                  </option>
                  {horariosDisponibles.map((hora) => <option key={hora} value={hora}>{hora}</option>)}
                </select>
                {errors.horaInicio && <p className="register-field-error" role="alert">{errors.horaInicio.message}</p>}
              </div>
            </div>

            {empleadoId && fecha && (
              <Card className="gap-3 border border-[var(--line)] bg-[#fffdfa] p-4 ring-0" aria-live="polite">
                <div>
                  <h2 className="text-base font-semibold text-[var(--coffee)]">Disponibilidad del empleado</h2>
                  <p className="text-sm text-[var(--muted)]">{fecha} · {servicioSeleccionado ? mostrarDuracion(servicioSeleccionado.duracionMinutos) : "Selecciona un servicio para calcular los espacios"}</p>
                </div>
                {estadoDisponibilidad.cargando ? (
                  <p role="status">Consultando agenda, horario y restricciones…</p>
                ) : estadoDisponibilidad.error ? (
                  <div className="services-error" role="alert">
                    <p>No se pudo consultar la disponibilidad: {estadoDisponibilidad.error}</p>
                    <button type="button" onClick={() => setIntentoDisponibilidad((intento) => intento + 1)}>Intentar de nuevo</button>
                  </div>
                ) : estadoDisponibilidad.disponible ? (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <section>
                      <h3 className="text-sm font-semibold">Horario de atención</h3>
                      {horariosDelDia.length ? horariosDelDia.map((horario) => (
                        <p key={horario.id}>{horario.horaInicio}–{horario.horaFin}</p>
                      )) : <p>No hay atención este día.</p>}
                    </section>
                    <section>
                      <h3 className="text-sm font-semibold">Citas ocupadas</h3>
                      {citasOcupadas.length ? citasOcupadas.map((cita) => (
                        <p key={cita.id}>{cita.horaInicio}–{cita.horaFin} · {cita.servicio?.nombre || "Cita"}</p>
                      )) : <p>Sin citas ocupadas.</p>}
                    </section>
                    <section>
                      <h3 className="text-sm font-semibold">Restricciones</h3>
                      {restriccionesDia.length ? restriccionesDia.map((restriccion) => (
                        <p key={restriccion.id}>
                          {restriccion.todoElDia ? "Todo el día" : `${restriccion.horaInicio || "—"}–${restriccion.horaFin || "—"}`}
                          {restriccion.motivo ? ` · ${restriccion.motivo}` : ""}
                        </p>
                      )) : <p>Sin restricciones.</p>}
                    </section>
                    <p className="sm:col-span-3" role="status">
                      {horariosDisponibles.length
                        ? `${horariosDisponibles.length} horas de inicio disponibles para este servicio.`
                        : "No hay horarios que permitan completar este servicio en la fecha seleccionada."}
                    </p>
                  </div>
                ) : null}
              </Card>
            )}

            <div>
              <label htmlFor="appointment-notes">Observaciones <span>(opcional)</span></label>
              <textarea
                id="appointment-notes"
                rows={3}
                maxLength={500}
                aria-invalid={Boolean(errors.observaciones)}
                {...register("observaciones", {
                  maxLength: { value: 500, message: "No superes los 500 caracteres." },
                  validate: (valor) => !valor || valor.trim().length >= 3 || "Escribe al menos 3 caracteres o deja el campo vacío.",
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              {errors.observaciones && <p className="register-field-error" role="alert">{errors.observaciones.message}</p>}
            </div>

            <fieldset className="grid gap-3">
              <legend className="text-sm font-semibold text-[var(--coffee)]">
                Servicios adicionales <span className="text-[var(--muted)]">(opcional)</span>
              </legend>
              {adicionales.length > 0 ? (
                <Controller
                  control={control}
                  name="adicionalIds"
                  render={({ field }) => (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {adicionales.map((adicional) => (
                        <label
                          className="flex items-center gap-2 rounded-md border border-[var(--line)] p-3 text-sm font-normal"
                          key={adicional.id}
                        >
                          <input
                            type="checkbox"
                            checked={field.value.includes(adicional.id)}
                            onChange={(event) => {
                              const ids = event.target.checked
                                ? [...field.value, adicional.id]
                                : field.value.filter((id) => id !== adicional.id);
                              field.onChange(ids);
                              clearErrors("root.server");
                            }}
                          />
                          <span>{adicional.nombre} · {mostrarPrecio(adicional.precio)}</span>
                        </label>
                      ))}
                    </div>
                  )}
                />
              ) : (
                <p className="services-message">No hay servicios adicionales activos.</p>
              )}
            </fieldset>

            <Card className="gap-3 border border-[var(--line)] bg-[#fffdfa] p-4 ring-0">
              <h2 className="text-base font-semibold text-[var(--coffee)]">Resumen estimado</h2>
              <p>
                Servicio: <strong>{servicioSeleccionado?.nombre || "Selecciona un servicio"}</strong>
              </p>
              <p>
                Costo del servicio: <strong>{servicioSeleccionado
                  ? mostrarPrecio(servicioSeleccionado.precioBase)
                  : "—"}</strong>
              </p>
              <p>Costo de adicionales: <strong>{mostrarPrecio(costoAdicionales)}</strong></p>
              <p>
                Costo total: <strong>{costoTotal === null ? "—" : mostrarPrecio(costoTotal)}</strong>
              </p>
              <p>
                Duración: <strong>{servicioSeleccionado
                  ? mostrarDuracion(servicioSeleccionado.duracionMinutos)
                  : "—"}</strong>
              </p>
              <p>Hora de finalización estimada: <strong>{horaFin || "—"}</strong></p>
            </Card>

            {errors.root?.server && (
              <p className="register-field-error" role="alert">{errors.root.server.message}</p>
            )}
            {error && <p className="register-field-error" role="alert">{error}</p>}
            <Button type="submit" disabled={isSubmitting || clientes.length === 0 || !estadoPendiente}>
              {isSubmitting ? "Guardando cita…" : "Registrar cita"}
            </Button>
          </form>
        </Card>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/citas">Volver a citas</Link>
      </Button>
    </div>
  );
}

export default PaginaCalculoCita;
