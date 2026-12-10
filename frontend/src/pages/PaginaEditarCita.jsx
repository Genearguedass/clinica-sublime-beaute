// Permite editar una cita y consultar la agenda del empleado.

import { Checkbox } from "../components/ui/checkbox.jsx";
import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import {
  calcularHoraFin,
  fechaLocalActual,
  nombreDia,
  obtenerHorariosDisponibles,
} from "../lib/disponibilidadUtils.js";
import { mostrarDuracion, mostrarPrecio } from "../lib/servicioUtils.js";
import { mostrarFechaCita } from "../lib/citaUtils.js";
import {
  actualizarCita,
  consultarDisponibilidadCita,
  obtenerCitaPorId,
  obtenerAgendaEmpleado,
  obtenerEmpleados,
  obtenerServicios,
  obtenerServiciosAdicionales,
  obtenerUsuariosPorRol,
} from "../services/catalogosService.js";

function nombreUsuario(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function ErrorCampoCita({ id, mensaje }) {
  if (!mensaje) return null;
  return <p id={id} className="register-field-error" role="alert">{mensaje}</p>;
}

function PaginaEditarCita() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = obtenerTokenSesion();
  const [cita, setCita] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [adicionales, setAdicionales] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [datos, setDatos] = useState({
    clienteId: "",
    servicioId: "",
    adicionalIds: [],
    empleadoId: "",
    fecha: "",
    horaInicio: "",
    observaciones: "",
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [errorGuardado, setErrorGuardado] = useState("");
  const [erroresCampos, setErroresCampos] = useState({});
  const [estadoDisponibilidad, setEstadoDisponibilidad] = useState({ cargando: false, disponible: null, motivo: "" });
  const [agendaDia, setAgendaDia] = useState(null);
  const [cargandoAgenda, setCargandoAgenda] = useState(false);
  const [errorAgenda, setErrorAgenda] = useState("");
  const [intentoAgenda, setIntentoAgenda] = useState(0);

  // Carga la cita y los catálogos para rellenar el formulario con los datos guardados.
  useEffect(() => {
    let sigueActivo = true;

    async function cargarDatos() {
      setCargando(true);
      setError("");
      try {
        const [
          datosCita,
          perfil,
          catalogoServicios,
          catalogoAdicionales,
          catalogoEmpleados,
          catalogoClientes,
        ] = await Promise.all([
          obtenerCitaPorId(id),
          token ? consultarApi("/usuarios/perfil", token) : Promise.resolve(null),
          obtenerServicios(),
          obtenerServiciosAdicionales(),
          obtenerEmpleados(),
          obtenerUsuariosPorRol("Cliente"),
        ]);
        if (!sigueActivo) return;

        setCita(datosCita);
        setUsuario(perfil);
        setServicios(catalogoServicios.filter((servicio) => servicio.activo));
        setAdicionales(catalogoAdicionales.filter((adicional) => adicional.activo));
        setEmpleados(catalogoEmpleados.filter((empleado) => empleado.activo));
        setClientes(catalogoClientes.filter((cliente) => cliente.activo));
        setDatos({
          clienteId: String(datosCita.cliente?.id || ""),
          servicioId: String(datosCita.servicio?.id || ""),
          adicionalIds: (datosCita.adicionales || []).map((adicional) => Number(adicional.id)),
          empleadoId: String(datosCita.empleado?.id || ""),
          fecha: datosCita.fecha || "",
          horaInicio: datosCita.horaInicio || "",
          observaciones: datosCita.observaciones || "",
        });
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarDatos();
    return () => { sigueActivo = false; };
  }, [id, token]);

  const rol = usuario?.rol?.nombre;
  const puedeEditar = Boolean(cita && usuario && cita.estadoCita?.permiteEdicion && (
    rol === "Administrador" ||
    (rol === "Empleado" && Number(usuario.id) === Number(cita.empleado?.usuario?.id))
  ));
  const servicio = servicios.find((item) => item.id === Number(datos.servicioId));
  const empleadosDisponibles = useMemo(() => empleados.filter((empleado) =>
    empleado.activo &&
    empleado.servicios?.some((item) => item.id === Number(datos.servicioId)) &&
    (rol !== "Empleado" || Number(empleado.id) === Number(usuario?.empleado?.id))
  ), [datos.servicioId, empleados, rol, usuario]);
  const adicionalesSeleccionados = adicionales.filter((adicional) =>
    datos.adicionalIds.includes(Number(adicional.id))
  );
  const costoAdicionales = adicionalesSeleccionados.reduce((total, adicional) => total + Number(adicional.precio), 0);
  const costoTotal = servicio ? Number(servicio.precioBase) + costoAdicionales : 0;
  const horaFin = calcularHoraFin(datos.horaInicio, servicio?.duracionMinutos);
  const diaSeleccionado = datos.fecha ? nombreDia(datos.fecha) : "";
  const horariosDelDia = agendaDia?.horarios?.filter((horario) =>
    horario.activo && horario.diaSemana?.nombre?.normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es") === diaSeleccionado
  ) || [];
  const citasOcupadas = agendaDia?.citas?.filter((citaActual) =>
    Number(citaActual.id) !== Number(cita?.id) &&
    citaActual.estadoCita?.bloqueaDisponibilidad !== false
  ) || [];
  const horariosDisponibles = useMemo(() => obtenerHorariosDisponibles({
    fecha: datos.fecha,
    duracionMinutos: servicio?.duracionMinutos,
    horarios: agendaDia?.horarios || [],
    citas: agendaDia?.citas || [],
    restricciones: agendaDia?.restricciones || [],
    citaIdExcluir: cita?.id,
  }), [agendaDia, cita?.id, datos.fecha, servicio]);

  // Al elegir otra fecha o empleado, se vuelve a consultar la agenda para validar el nuevo horario.
  useEffect(() => {
    if (!puedeEditar || !datos.empleadoId || !datos.fecha) {
      setAgendaDia(null);
      setErrorAgenda("");
      setCargandoAgenda(false);
      return undefined;
    }

    let sigueActivo = true;
    setCargandoAgenda(true);
    setErrorAgenda("");
    obtenerAgendaEmpleado(Number(datos.empleadoId), datos.fecha)
      .then((agenda) => { if (sigueActivo) setAgendaDia(agenda); })
      .catch((errorConsulta) => {
        if (sigueActivo) {
          setAgendaDia(null);
          setErrorAgenda(errorConsulta.message);
        }
      })
      .finally(() => { if (sigueActivo) setCargandoAgenda(false); });

    return () => { sigueActivo = false; };
  }, [datos.empleadoId, datos.fecha, intentoAgenda, puedeEditar]);

  useEffect(() => {
    if (!cita || !puedeEditar || !servicio || !datos.empleadoId || !datos.fecha || !datos.horaInicio || !horaFin) {
      setEstadoDisponibilidad({ cargando: false, disponible: null, motivo: "" });
      return undefined;
    }

    let sigueActivo = true;
    setEstadoDisponibilidad({ cargando: true, disponible: null, motivo: "" });

    consultarDisponibilidadCita({
      empleadoId: Number(datos.empleadoId),
      servicioId: Number(datos.servicioId),
      fecha: datos.fecha,
      horaInicio: datos.horaInicio,
      horaFin,
      citaIdExcluir: Number(id),
    }).then((resultado) => {
      if (sigueActivo) {
        setEstadoDisponibilidad({
          cargando: false,
          disponible: resultado.disponible,
          motivo: resultado.motivo || "",
        });
      }
    }).catch((errorConsulta) => {
      if (sigueActivo) {
        setEstadoDisponibilidad({ cargando: false, disponible: false, motivo: errorConsulta.message });
      }
    });

    return () => { sigueActivo = false; };
  }, [cita, datos.empleadoId, datos.fecha, datos.horaInicio, datos.servicioId, horaFin, id, puedeEditar, servicio]);

  // Actualiza un campo y limpia su error para que el formulario muestre el nuevo valor.
  const actualizarCampo = (campo, valor) => {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }));
    setErroresCampos((actuales) => ({ ...actuales, [campo]: "" }));
    setErrorGuardado("");
  };

  // Recupera los valores originales de la cita y elimina errores de edición.
  const restablecerCambios = () => {
    setDatos({
      clienteId: String(cita.cliente?.id || ""),
      servicioId: String(cita.servicio?.id || ""),
      adicionalIds: (cita.adicionales || []).map((adicional) => Number(adicional.id)),
      empleadoId: String(cita.empleado?.id || ""),
      fecha: cita.fecha || "",
      horaInicio: cita.horaInicio || "",
      observaciones: cita.observaciones || "",
    });
    setErroresCampos({});
    setErrorGuardado("");
    setEstadoDisponibilidad({ cargando: false, disponible: null, motivo: "" });
  };

  // Valida la nueva hora y envía los cambios de la cita al API.
  const enviarFormulario = async (event) => {
    event.preventDefault();
    setErrorGuardado("");
    const observaciones = datos.observaciones.trim();
    const nuevosErrores = {};
    if (!datos.clienteId) nuevosErrores.clienteId = "Selecciona el cliente de esta cita.";
    if (!datos.servicioId) nuevosErrores.servicioId = "Selecciona el tratamiento que se realizará.";
    if (!datos.empleadoId) {
      nuevosErrores.empleadoId = empleadosDisponibles.length
        ? "Selecciona quién atenderá la cita."
        : "No hay empleados activos asignados al tratamiento seleccionado.";
    }
    if (!datos.fecha) nuevosErrores.fecha = "Selecciona la fecha de la cita.";
    else if (datos.fecha < fechaLocalActual()) nuevosErrores.fecha = "La fecha de la cita no puede estar en el pasado.";
    if (!datos.horaInicio) nuevosErrores.horaInicio = horariosDisponibles.length
      ? "Selecciona una hora de inicio disponible."
      : "No hay horarios disponibles para esa fecha y tratamiento.";
    else if (!horaFin) nuevosErrores.horaInicio = `A las ${datos.horaInicio}, el tratamiento terminaría después de medianoche.`;
    if (!servicio && datos.servicioId) nuevosErrores.servicioId = "El tratamiento seleccionado ya no está disponible. Elige otro.";
    if (observaciones && observaciones.length < 3) {
      nuevosErrores.observaciones = "Escribe al menos 3 caracteres o deja las observaciones vacías.";
    } else if (observaciones.length > 500) {
      nuevosErrores.observaciones = "Las observaciones no pueden superar los 500 caracteres.";
    }

    setErroresCampos(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    if (estadoDisponibilidad.disponible !== true) {
      setErroresCampos({ horaInicio: estadoDisponibilidad.motivo || "Espera a que termine la validación de disponibilidad." });
      return;
    }

    setGuardando(true);
    try {
      await actualizarCita(id, {
        clienteId: Number(datos.clienteId),
        empleadoId: Number(datos.empleadoId),
        servicioId: Number(datos.servicioId),
        fecha: datos.fecha,
        horaInicio: datos.horaInicio,
        horaFin,
        duracionMinutos: Number(servicio.duracionMinutos),
        precioServicio: Number(servicio.precioBase),
        costoAdicionales,
        costoTotal,
        observaciones: observaciones || null,
        adicionalIds: datos.adicionalIds,
      }, token);
      navigate(`/citas/${id}`, { state: { mensajeExito: "La cita se actualizó correctamente." } });
    } catch (errorSolicitud) {
      setErrorGuardado(errorSolicitud.message);
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return <p className="services-message" role="status">Cargando cita y datos…</p>;
  }

  if (error) {
    return (
      <div className="services-page">
        <p className="services-message services-error" role="alert">
          No se pudo cargar la cita: {error}
        </p>
        <Button asChild variant="outline">
          <Link to={`/citas/${id}`}>Volver al detalle</Link>
        </Button>
      </div>
    );
  }

  if (!cita) return <p className="services-message">No se encontró la cita solicitada.</p>;

  if (!puedeEditar) {
    return (
      <div className="services-page">
        <p className="services-message">
          No tienes permiso para editar esta cita o su estado actual no permite cambios.
        </p>
        <Button asChild variant="outline">
          <Link to={`/citas/${id}`}>Volver al detalle</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="edit-appointment-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · AGENDA</p>
        <h1 id="edit-appointment-title">Editar cita</h1>
        <p>Actualiza los datos de la cita. El costo, la duración y la disponibilidad se revisan antes de guardar.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        <form className="login-form service-create-form" noValidate onSubmit={enviarFormulario}>
          <div>
            <label htmlFor="edit-appointment-client">Cliente <span className="register-required">*</span></label>
            <Select
              id="edit-appointment-client"
              required
              aria-invalid={Boolean(erroresCampos.clienteId)}
              aria-describedby={erroresCampos.clienteId ? "edit-appointment-client-error" : undefined}
              value={datos.clienteId}
              onChange={(event) => actualizarCampo("clienteId", event.target.value)}
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {nombreUsuario(cliente)} · {cliente.correo}
                </option>
              ))}
            </Select>
            <ErrorCampoCita id="edit-appointment-client-error" mensaje={erroresCampos.clienteId} />
          </div>

          <div>
            <label htmlFor="edit-appointment-service">Servicio principal <span className="register-required">*</span></label>
            <Select
              id="edit-appointment-service"
              required
              aria-invalid={Boolean(erroresCampos.servicioId)}
              aria-describedby={erroresCampos.servicioId ? "edit-appointment-service-error" : undefined}
              value={datos.servicioId}
              onChange={(event) => {
                actualizarCampo("servicioId", event.target.value);
                actualizarCampo("empleadoId", "");
                actualizarCampo("horaInicio", "");
              }}
            >
              <option value="">Selecciona un servicio</option>
              {servicios.map((item) => (
                <option key={item.id} value={item.id}>{item.nombre}</option>
              ))}
            </Select>
            <ErrorCampoCita id="edit-appointment-service-error" mensaje={erroresCampos.servicioId} />
          </div>

          <div>
            <label htmlFor="edit-appointment-employee">Empleado <span className="register-required">*</span></label>
            <Select
              id="edit-appointment-employee"
              required
              aria-invalid={Boolean(erroresCampos.empleadoId)}
              aria-describedby={erroresCampos.empleadoId ? "edit-appointment-employee-error" : undefined}
              disabled={!servicio}
              value={datos.empleadoId}
              onChange={(event) => {
                actualizarCampo("empleadoId", event.target.value);
                actualizarCampo("horaInicio", "");
              }}
            >
              <option value="">Selecciona un empleado</option>
              {empleadosDisponibles.map((empleado) => (
                <option key={empleado.id} value={empleado.id}>
                  {nombreUsuario(empleado.usuario)}
                </option>
              ))}
            </Select>
            {servicio && empleadosDisponibles.length === 0 && (
              <p className="services-message">
                No hay empleados activos asignados a este servicio.
              </p>
            )}
            <ErrorCampoCita id="edit-appointment-employee-error" mensaje={erroresCampos.empleadoId} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-appointment-date">Fecha <span className="register-required">*</span></label>
              <Input id="edit-appointment-date" type="date" min={fechaLocalActual()} required aria-invalid={Boolean(erroresCampos.fecha)} aria-describedby={erroresCampos.fecha ? "edit-appointment-date-error" : undefined} value={datos.fecha} onChange={(event) => {
                actualizarCampo("fecha", event.target.value);
                actualizarCampo("horaInicio", "");
              }} />
              <ErrorCampoCita id="edit-appointment-date-error" mensaje={erroresCampos.fecha} />
            </div>
            <div>
              <label htmlFor="edit-appointment-time">Hora de inicio <span className="register-required">*</span></label>
              <Select id="edit-appointment-time" required aria-invalid={Boolean(erroresCampos.horaInicio)} aria-describedby={erroresCampos.horaInicio ? "edit-appointment-time-error" : undefined} disabled={cargandoAgenda || !datos.empleadoId || !datos.fecha || !horariosDisponibles.length} value={datos.horaInicio} onChange={(event) => actualizarCampo("horaInicio", event.target.value)}>
                <option value="">{cargandoAgenda ? "Consultando horarios…" : "Selecciona un horario disponible"}</option>
                {horariosDisponibles.map((hora) => <option key={hora} value={hora}>{hora}</option>)}
              </Select>
              <ErrorCampoCita id="edit-appointment-time-error" mensaje={erroresCampos.horaInicio} />
              {!cargandoAgenda && datos.empleadoId && datos.fecha && !errorAgenda && !horariosDisponibles.length && (
                <p className="services-message">No hay horarios disponibles para esta fecha y servicio.</p>
              )}
            </div>
          </div>

          {datos.empleadoId && datos.fecha && (
            <Card className="gap-4 border border-[var(--line)] bg-[#fffdfa] p-4 ring-0" aria-live="polite">
              <div>
                <h2 className="text-base font-semibold text-[var(--coffee)]">Agenda del empleado</h2>
                <p className="text-sm text-[var(--muted)]">{mostrarFechaCita(datos.fecha)} · {servicio ? mostrarDuracion(servicio.duracionMinutos) : "Selecciona un servicio"}</p>
              </div>
              {cargandoAgenda ? (
                <p role="status">Consultando horario, citas y restricciones…</p>
              ) : errorAgenda ? (
                <div className="services-error" role="alert">
                  <p>No se pudo cargar la agenda: {errorAgenda}</p>
                  <button type="button" onClick={() => setIntentoAgenda((actual) => actual + 1)}>Intentar de nuevo</button>
                </div>
              ) : agendaDia ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <section>
                    <h3 className="text-sm font-semibold">Horario de atención</h3>
                    {horariosDelDia.length ? horariosDelDia.map((horario) => (
                      <p key={horario.id}>{horario.horaInicio}–{horario.horaFin}</p>
                    )) : <p>El establecimiento no atiende este día.</p>}
                  </section>
                  <section>
                    <h3 className="text-sm font-semibold">Citas ocupadas</h3>
                    {citasOcupadas.length ? citasOcupadas.map((citaOcupada) => (
                      <p key={citaOcupada.id}>
                        {citaOcupada.horaInicio}–{citaOcupada.horaFin} · {citaOcupada.servicio?.nombre || "Cita"} · {nombreUsuario(citaOcupada.cliente)}
                      </p>
                    )) : <p>Sin citas ocupadas.</p>}
                  </section>
                  <section>
                    <h3 className="text-sm font-semibold">Restricciones</h3>
                    {agendaDia.restricciones?.length ? agendaDia.restricciones.map((restriccion) => (
                      <p key={restriccion.id}>
                        {restriccion.todoElDia ? "Todo el día" : `${restriccion.horaInicio || "—"}–${restriccion.horaFin || "—"}`}
                        {restriccion.motivo ? ` · ${restriccion.motivo}` : ""}
                      </p>
                    )) : <p>Sin restricciones.</p>}
                  </section>
                  <p className="sm:col-span-3" role="status">
                    {horariosDisponibles.length
                      ? `${horariosDisponibles.length} horarios de inicio disponibles para este servicio.`
                      : "No hay horarios disponibles para completar este servicio en la fecha seleccionada."}
                  </p>
                </div>
              ) : null}
            </Card>
          )}

          <fieldset className="grid gap-3">
            <legend className="text-sm font-semibold text-[var(--coffee)]">Servicios adicionales <span className="text-[var(--muted)]">(opcional)</span></legend>
            {adicionales.length ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {adicionales.map((adicional) => (
                  <label className="flex items-center gap-2 rounded-md border border-[var(--line)] p-3 text-sm font-normal" key={adicional.id}>
                    <Checkbox
                      type="checkbox"
                      checked={datos.adicionalIds.includes(Number(adicional.id))}
                      onChange={(event) => {
                        const ids = event.target.checked
                          ? [...datos.adicionalIds, Number(adicional.id)]
                          : datos.adicionalIds.filter((actual) => actual !== Number(adicional.id));
                        actualizarCampo("adicionalIds", ids);
                      }}
                    />
                    <span>{adicional.nombre} · {mostrarPrecio(adicional.precio)}</span>
                  </label>
                ))}
              </div>
            ) : <p className="services-message">No hay servicios adicionales activos.</p>}
          </fieldset>

          <div>
            <label htmlFor="edit-appointment-notes">Observaciones <span>(opcional)</span></label>
            <Textarea id="edit-appointment-notes" rows={3} maxLength={500} aria-invalid={Boolean(erroresCampos.observaciones)} aria-describedby={erroresCampos.observaciones ? "edit-appointment-notes-error" : undefined} value={datos.observaciones} onChange={(event) => actualizarCampo("observaciones", event.target.value)} />
            <ErrorCampoCita id="edit-appointment-notes-error" mensaje={erroresCampos.observaciones} />
          </div>

          <Card className="gap-3 border border-[var(--line)] bg-[#fffdfa] p-4 ring-0">
            <h2 className="text-base font-semibold text-[var(--coffee)]">Resumen actualizado</h2>
            <p>Servicio: <strong>{servicio?.nombre || "Selecciona un servicio"}</strong></p>
            <p>Costo del servicio: <strong>{servicio ? mostrarPrecio(servicio.precioBase) : "—"}</strong></p>
            <p>Costo de adicionales: <strong>{mostrarPrecio(costoAdicionales)}</strong></p>
            <p>Costo total: <strong>{servicio ? mostrarPrecio(costoTotal) : "—"}</strong></p>
            <p>Duración: <strong>{servicio ? mostrarDuracion(servicio.duracionMinutos) : "—"}</strong></p>
            <p>Hora de finalización: <strong>{horaFin || "—"}</strong></p>
          </Card>

          {datos.empleadoId && datos.fecha && datos.horaInicio && (
            <p className={estadoDisponibilidad.disponible ? "register-feedback" : "register-field-error"} role={estadoDisponibilidad.cargando ? "status" : "alert"}>
              {estadoDisponibilidad.cargando
                ? "Consultando disponibilidad…"
                : estadoDisponibilidad.disponible
                  ? "Horario disponible para esta cita."
                  : estadoDisponibilidad.motivo || "El horario seleccionado no está disponible."}
            </p>
          )}
          {errorGuardado && <p className="register-field-error" role="alert">{errorGuardado}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full" type="submit" disabled={guardando || estadoDisponibilidad.cargando || clientes.length === 0}>
              {guardando ? "Guardando cambios…" : "Guardar cambios"}
            </Button>
            <Button className="w-full" type="button" variant="outline" onClick={restablecerCambios} disabled={guardando}>
              Restablecer cambios
            </Button>
          </div>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline"><Link to={`/citas/${id}`}>Volver al detalle</Link></Button>
    </div>
  );
}

export default PaginaEditarCita;
