// Muestra los datos de una cita y las acciones permitidas por rol.

import { Select } from "../components/ui/select.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog.jsx";
import {
  colorEstadoCita,
  mostrarDuracionCita,
  mostrarFechaCita,
  mostrarMontoCita,
  obtenerNombreUsuario,
} from "../lib/citaUtils.js";
import { mostrarTextoDemostracion } from "../lib/restriccionUtils.js";
import {
  cambiarEstadoCita,
  cancelarCita,
  obtenerCitaPorId,
  obtenerEstadosCita,
} from "../services/catalogosService.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";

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
  const location = useLocation();
  const [cita, setCita] = useState(null);
  const [estadosCita, setEstadosCita] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [mostrarFormularioCancelacion, setMostrarFormularioCancelacion] = useState(false);
  const [motivoCancelacion, setMotivoCancelacion] = useState("");
  const [cancelando, setCancelando] = useState(false);
  const [errorCancelacion, setErrorCancelacion] = useState("");
  const [mensajeCancelacion, setMensajeCancelacion] = useState("");
  const [mostrarCambioEstado, setMostrarCambioEstado] = useState(false);
  const [estadoSeleccionado, setEstadoSeleccionado] = useState("");
  const [actualizandoEstado, setActualizandoEstado] = useState(false);
  const [errorEstado, setErrorEstado] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");
  const token = obtenerTokenSesion();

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

  useEffect(() => {
    let sigueActivo = true;
    obtenerEstadosCita()
      .then((estados) => {
        if (sigueActivo) setEstadosCita(estados.filter((estado) => estado.activo));
      })
      .catch(() => {
        if (sigueActivo) setEstadosCita([]);
      });

    return () => { sigueActivo = false; };
  }, []);

  useEffect(() => {
    let sigueActivo = true;
    if (!token) {
      setUsuarioActual(null);
      return undefined;
    }

    consultarApi("/usuarios/perfil", token)
      .then((usuario) => {
        if (sigueActivo) setUsuarioActual(usuario);
      })
      .catch(() => {
        if (sigueActivo) setUsuarioActual(null);
      });

    return () => { sigueActivo = false; };
  }, [token]);

  const puedeCancelar = useMemo(() => {
    if (!cita || !usuarioActual || ["Cancelada", "Finalizada"].includes(cita.estadoCita?.nombre)) return false;

    const rol = usuarioActual.rol?.nombre;
    if (rol === "Administrador") return true;
    if (rol === "Empleado") {
      return Number(usuarioActual.id) === Number(cita.empleado?.usuario?.id);
    }
    if (rol === "Cliente") {
      return cita.estadoCita?.permiteCancelacionCliente &&
        Number(usuarioActual.id) === Number(cita.cliente?.id);
    }
    return false;
  }, [cita, usuarioActual]);

  const puedeCambiarEstado = useMemo(() => {
    if (!cita || !usuarioActual || ["Cancelada", "Finalizada"].includes(cita.estadoCita?.nombre)) {
      return false;
    }

    const rol = usuarioActual.rol?.nombre;
    if (rol === "Administrador") return true;
    return rol === "Empleado" &&
      Number(usuarioActual.id) === Number(cita.empleado?.usuario?.id);
  }, [cita, usuarioActual]);

  const opcionesEstado = estadosCita.filter((estado) =>
    estado.nombre !== "Cancelada" && estado.id !== cita?.estadoCita?.id
  );
  const esPersonalActual = ["Administrador", "Empleado"].includes(usuarioActual?.rol?.nombre);

  // Envía al API el motivo de cancelación y luego cierra el formulario.
  const confirmarCancelacion = async (event) => {
    event.preventDefault();
    const motivo = motivoCancelacion.trim();
    if (!esPersonalActual && (motivo.length < 5 || motivo.length > 255)) {
      setErrorCancelacion("Escribe un motivo de entre 5 y 255 caracteres.");
      return;
    }

    setCancelando(true);
    setErrorCancelacion("");
    setMensajeCancelacion("");
    try {
      let citaActualizada;
      if (esPersonalActual) {
        const estadoCancelada = estadosCita.find((estado) => estado.nombre === "Cancelada");
        if (!estadoCancelada) throw new Error("El API no devolvió el estado Cancelada.");
        citaActualizada = await cambiarEstadoCita(id, estadoCancelada.id, token);
      } else {
        citaActualizada = await cancelarCita(id, motivo, token);
      }
      setCita(citaActualizada);
      setMensajeCancelacion("La cita se canceló correctamente.");
      setMostrarFormularioCancelacion(false);
      setMotivoCancelacion("");
    } catch (errorSolicitud) {
      setErrorCancelacion(errorSolicitud.message);
    } finally {
      setCancelando(false);
    }
  };

  // Envía al API el nuevo estado de la cita elegido por el personal.
  const confirmarCambioEstado = async (event) => {
    event.preventDefault();
    if (!estadoSeleccionado) {
      setErrorEstado("Selecciona el nuevo estado de la cita.");
      return;
    }

    setActualizandoEstado(true);
    setErrorEstado("");
    setMensajeEstado("");
    try {
      const citaActualizada = await cambiarEstadoCita(id, estadoSeleccionado, token);
      setCita(citaActualizada);
      setMensajeEstado("El estado de la cita se actualizó correctamente.");
      setMostrarCambioEstado(false);
      setEstadoSeleccionado("");
    } catch (errorSolicitud) {
      setErrorEstado(errorSolicitud.message);
    } finally {
      setActualizandoEstado(false);
    }
  };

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
        <>
          {location.state?.mensajeExito && <p className="register-feedback mb-4" role="status">{location.state.mensajeExito}</p>}
          <Card className="employee-card mx-auto w-full max-w-3xl gap-4">
            <div className="employee-card-heading">
              <h2>Información de la cita</h2>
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
            {cita.observaciones && <p>Observaciones: {mostrarTextoDemostracion(cita.observaciones)}</p>}
            {cita.motivoCancelacion && <p>Motivo de cancelación: {mostrarTextoDemostracion(cita.motivoCancelacion)}</p>}
          </Card>
          {mensajeEstado && <p className="register-feedback mt-4" role="status">{mensajeEstado}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {puedeCambiarEstado && cita.estadoCita?.permiteEdicion && (
              <Button asChild>
                <Link to={`/citas/${id}/editar`}>Editar cita</Link>
              </Button>
            )}
            {puedeCambiarEstado && opcionesEstado.length > 0 && !mostrarCambioEstado && (
              <Button
                variant="outline"
                onClick={() => {
                  setErrorEstado("");
                  setMostrarFormularioCancelacion(false);
                  setMostrarCambioEstado(true);
                }}
              >
                Cambiar estado
              </Button>
            )}
            {puedeCancelar && (
              <Dialog
                open={mostrarFormularioCancelacion}
                onOpenChange={setMostrarFormularioCancelacion}
              >
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setErrorCancelacion("");
                      setMostrarCambioEstado(false);
                    }}
                  >
                    Cancelar cita
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cancelar cita</DialogTitle>
                    <DialogDescription>
                      {esPersonalActual
                        ? "Confirma que deseas cambiar el estado de esta cita a Cancelada."
                        : "Indica el motivo para registrar la cancelación."}
                    </DialogDescription>
                  </DialogHeader>
                  <form className="grid gap-3" onSubmit={confirmarCancelacion}>
                    {!esPersonalActual && (
                      <>
                        <label htmlFor="cancellation-reason" className="font-semibold">
                          Motivo de cancelación
                        </label>
                        <Textarea
                          id="cancellation-reason"
                          rows={3}
                          minLength={5}
                          maxLength={255}
                          required
                          value={motivoCancelacion}
                          onChange={(event) => setMotivoCancelacion(event.target.value)}
                          aria-invalid={Boolean(errorCancelacion)}
                          aria-describedby={errorCancelacion ? "cancellation-error" : undefined}
                          placeholder="Indica por qué se cancela la cita"
                        />
                        <p className="text-sm text-[var(--muted)]">Escribe entre 5 y 255 caracteres.</p>
                      </>
                    )}
                    {errorCancelacion && <p id="cancellation-error" className="register-field-error" role="alert">{errorCancelacion}</p>}
                    <DialogFooter>
                      <Button type="submit" disabled={cancelando || (!esPersonalActual && motivoCancelacion.trim().length < 5)}>
                        {cancelando ? "Cancelando…" : "Confirmar cancelación"}
                      </Button>
                      <DialogClose asChild>
                        <Button type="button" variant="outline" disabled={cancelando}>
                          Volver
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
            <Button asChild variant="outline">
              <Link to="/citas">Volver a citas</Link>
            </Button>
          </div>
          {puedeCambiarEstado && mostrarCambioEstado && (
            <Card className="mx-auto mt-5 w-full max-w-3xl gap-3 border border-[var(--line)] p-5">
              <form className="grid gap-3" onSubmit={confirmarCambioEstado}>
                <label htmlFor="appointment-status" className="font-semibold">
                  Nuevo estado
                </label>
                <Select
                  id="appointment-status"
                  required
                  value={estadoSeleccionado}
                  onChange={(event) => setEstadoSeleccionado(event.target.value)}
                  aria-invalid={Boolean(errorEstado)}
                  aria-describedby={errorEstado ? "appointment-status-error" : undefined}
                >
                  <option value="">Selecciona un estado</option>
                  {opcionesEstado.map((estado) => (
                    <option key={estado.id} value={estado.id}>{estado.nombre}</option>
                  ))}
                </Select>
                {errorEstado && <p id="appointment-status-error" className="register-field-error" role="alert">{errorEstado}</p>}
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={actualizandoEstado || !estadoSeleccionado}>
                    {actualizandoEstado ? "Actualizando…" : "Guardar estado"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={actualizandoEstado}
                    onClick={() => setMostrarCambioEstado(false)}
                  >
                    Volver
                  </Button>
                </div>
              </form>
            </Card>
          )}
          {mensajeCancelacion && <p className="register-feedback mt-4" role="status">{mensajeCancelacion}</p>}
        </>
      ) : (
        <p className="services-message">No se encontró la cita solicitada.</p>
      )}

      {!cita && (
        <Button asChild className="mt-6" variant="outline">
          <Link to="/citas">Volver a citas</Link>
        </Button>
      )}
    </div>
  );
}

export default PaginaDetalleCita;
