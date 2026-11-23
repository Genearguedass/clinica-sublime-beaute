import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  colorEstadoCita,
  mostrarDuracionCita,
  mostrarFechaCita,
  mostrarMontoCita,
  obtenerNombreUsuario,
} from "../lib/citaUtils.js";
import { cancelarCita, obtenerCitaPorId } from "../services/catalogosService.js";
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
  const [cita, setCita] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [mostrarFormularioCancelacion, setMostrarFormularioCancelacion] = useState(false);
  const [motivoCancelacion, setMotivoCancelacion] = useState("");
  const [cancelando, setCancelando] = useState(false);
  const [errorCancelacion, setErrorCancelacion] = useState("");
  const [mensajeCancelacion, setMensajeCancelacion] = useState("");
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
    if (!cita || !usuarioActual || !cita.estadoCita?.permiteCancelacionCliente ||
      cita.estadoCita?.nombre === "Cancelada") return false;

    const rol = usuarioActual.rol?.nombre;
    if (rol === "Administrador") return true;
    if (rol === "Empleado") {
      return Number(usuarioActual.id) === Number(cita.empleado?.usuario?.id);
    }
    if (rol === "Cliente") {
      return Number(usuarioActual.id) === Number(cita.cliente?.id);
    }
    return false;
  }, [cita, usuarioActual]);

  const confirmarCancelacion = async (event) => {
    event.preventDefault();
    const motivo = motivoCancelacion.trim();
    if (motivo.length < 5 || motivo.length > 255) {
      setErrorCancelacion("Escribe un motivo de entre 5 y 255 caracteres.");
      return;
    }

    setCancelando(true);
    setErrorCancelacion("");
    setMensajeCancelacion("");
    try {
      const citaActualizada = await cancelarCita(id, motivo, token);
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
          <Card className="employee-card mx-auto w-full max-w-3xl gap-4">
            <div className="employee-card-heading">
              <h2>Cita #{cita.id}</h2>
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
            {cita.observaciones && <p>Observaciones: {cita.observaciones}</p>}
            {cita.motivoCancelacion && <p>Motivo de cancelación: {cita.motivoCancelacion}</p>}
          </Card>
          {mensajeCancelacion && <p className="register-feedback mt-4" role="status">{mensajeCancelacion}</p>}
          {puedeCancelar && !mostrarFormularioCancelacion && (
            <Button
              className="mt-6"
              variant="outline"
              onClick={() => {
                setErrorCancelacion("");
                setMostrarFormularioCancelacion(true);
              }}
            >
              Cancelar cita
            </Button>
          )}
          {puedeCancelar && mostrarFormularioCancelacion && (
            <Card className="mx-auto mt-5 w-full max-w-3xl gap-3 border border-[var(--line)] p-5">
              <form className="grid gap-3" onSubmit={confirmarCancelacion}>
                <label htmlFor="cancellation-reason" className="font-semibold">
                  Motivo de cancelación
                </label>
                <textarea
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
                {errorCancelacion && <p id="cancellation-error" className="register-field-error" role="alert">{errorCancelacion}</p>}
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={cancelando || motivoCancelacion.trim().length < 5}>
                    {cancelando ? "Cancelando…" : "Confirmar cancelación"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={cancelando}
                    onClick={() => setMostrarFormularioCancelacion(false)}
                  >
                    Volver
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </>
      ) : (
        <p className="services-message">No se encontró la cita solicitada.</p>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/citas">Volver a citas</Link>
      </Button>
    </div>
  );
}

export default PaginaDetalleCita;
