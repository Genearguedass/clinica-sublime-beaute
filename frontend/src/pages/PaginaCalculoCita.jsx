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
  obtenerEmpleados,
  obtenerEstadosCita,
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
  const horaInicio = watch("horaInicio");
  const horaFin = calcularHoraFin(horaInicio, servicioSeleccionado?.duracionMinutos);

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
                <input
                  id="appointment-time"
                  type="time"
                  step="900"
                  aria-required="true"
                  aria-invalid={Boolean(errors.horaInicio)}
                  {...register("horaInicio", {
                    required: "Selecciona una hora de inicio.",
                    validate: (valor) => !valor || !servicioSeleccionado || Boolean(calcularHoraFin(valor, servicioSeleccionado.duracionMinutos)) || "La duración del servicio no puede pasar de medianoche.",
                  })}
                />
                {errors.horaInicio && <p className="register-field-error" role="alert">{errors.horaInicio.message}</p>}
              </div>
            </div>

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
