// Muestra el perfil, servicios, citas y restricciones de un empleado.

import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  cambiarEstadoEmpleado,
  obtenerCitasPorEmpleado,
  obtenerEmpleadoPorId,
  obtenerRestricciones,
} from "../services/catalogosService.js";
import { mostrarFechaRestriccion, mostrarMotivoRestriccion } from "../lib/restriccionUtils.js";
import { obtenerImagenEmpleado } from "../lib/empleadoUtils.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";

function obtenerNombre(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function PaginaDetalleEmpleado() {
  const { id } = useParams();
  const location = useLocation();
  const [empleado, setEmpleado] = useState(null);
  const [esAdmin, setEsAdmin] = useState(false);
  const [idEmpleadoActual, setIdEmpleadoActual] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoEstado, setActualizandoEstado] = useState(false);
  const [errorEstado, setErrorEstado] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");
  const [resumen, setResumen] = useState({ citas: [], restricciones: [], cargando: true, error: "" });
  const [intentoResumen, setIntentoResumen] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarEmpleado() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerEmpleadoPorId(id);
        if (sigueActivo) setEmpleado(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarEmpleado();

    return () => {
      sigueActivo = false;
    };
  }, [id]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarResumen() {
      setResumen({ citas: [], restricciones: [], cargando: true, error: "" });
      try {
        const [citas, restricciones] = await Promise.all([
          obtenerCitasPorEmpleado(id),
          obtenerRestricciones(),
        ]);
        if (!sigueActivo) return;
        setResumen({
          citas,
          restricciones: restricciones.filter((restriccion) => {
            const empleadoRestriccionId = restriccion.empleado?.id ?? restriccion.empleadoId;
            // También muestra los bloqueos generales, que afectan a este empleado.
            return restriccion.activo && (
              empleadoRestriccionId == null
              || Number(empleadoRestriccionId) === Number(id)
            );
          }),
          cargando: false,
          error: "",
        });
      } catch (errorConsulta) {
        if (sigueActivo) setResumen({ citas: [], restricciones: [], cargando: false, error: errorConsulta.message });
      }
    }

    cargarResumen();
    return () => { sigueActivo = false; };
  }, [id, intentoResumen]);

  useEffect(() => {
    let sigueActivo = true;
    const token = obtenerTokenSesion();
    if (!token) return undefined;

    consultarApi("/usuarios/perfil", token)
      .then((usuario) => {
        if (sigueActivo) {
          setEsAdmin(usuario.rol?.nombre === "Administrador");
          setIdEmpleadoActual(usuario.empleado?.id ?? null);
        }
      })
      .catch(() => {
        if (sigueActivo) setEsAdmin(false);
      });

    return () => { sigueActivo = false; };
  }, []);

  // Pide al API activar o desactivar la cuenta del empleado.
  const alternarEstado = async () => {
    setActualizandoEstado(true);
    setErrorEstado("");
    setMensajeEstado("");

    try {
      const empleadoActualizado = await cambiarEstadoEmpleado(
        id,
        !empleado.activo,
        obtenerTokenSesion()
      );
      setEmpleado(empleadoActualizado);
      setMensajeEstado(empleadoActualizado.activo
        ? "Empleado activado correctamente."
        : "Empleado desactivado correctamente.");
    } catch (errorActualizacion) {
      setErrorEstado(errorActualizacion.message);
    } finally {
      setActualizandoEstado(false);
    }
  };

  const nombre = obtenerNombre(empleado?.usuario) || "Nombre no disponible";
  const imagenEmpleado = obtenerImagenEmpleado(empleado);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="employee-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · EQUIPO</p>
        <h1 id="employee-detail-title">Detalle del empleado</h1>
        <p>Consulta su especialidad y los servicios que tiene asignados.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando empleado…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar el empleado: {error}</p>
        </div>
      ) : empleado ? (
        <>
        {location.state?.mensajeExito && <p className="register-feedback mb-4" role="status">{location.state.mensajeExito}</p>}
        {mensajeEstado && <p className="register-feedback mb-4" role="status">{mensajeEstado}</p>}
        {errorEstado && <p className="register-field-error mb-4" role="alert">{errorEstado}</p>}
        <Card className="employee-card mx-auto w-full max-w-3xl gap-0 py-0 ring-0">
          <div className="employee-card-heading">
            <span className={`employee-avatar ${imagenEmpleado ? "has-photo" : ""}`} aria-hidden="true">
              {imagenEmpleado
                ? <img className="employee-avatar-photo" src={imagenEmpleado} alt="" />
                : nombre.charAt(0).toLocaleUpperCase("es")}
            </span>
            <Badge
              className={`service-status h-auto ${empleado.activo ? "is-active" : "is-inactive"}`}
              variant="secondary"
            >
              {empleado.activo ? "Activo" : "Inactivo"}
            </Badge>
          </div>
          <h2>{nombre}</h2>
          <p className="employee-specialty">
            {empleado.especialidad?.nombre || "Especialidad no indicada"}
          </p>
          <p className="employee-description">
            {empleado.descripcion || "Sin descripción disponible."}
          </p>
          <div className="employee-services">
            <h3>Servicios asignados</h3>
            {empleado.servicios?.length ? (
              <ul>
                {empleado.servicios.map((servicio) => (
                  <li key={servicio.id}>{servicio.nombre}</li>
                ))}
              </ul>
            ) : (
              <p>No tiene servicios asignados.</p>
            )}
          </div>
          <div className="employee-services">
            <h3>Citas asignadas</h3>
            {resumen.cargando ? (
              <p role="status">Consultando citas…</p>
            ) : resumen.error ? (
              <div className="services-error" role="alert">
                <p>No se pudo consultar la cantidad de citas: {resumen.error}</p>
                <button type="button" onClick={() => setIntentoResumen((actual) => actual + 1)}>
                  Intentar de nuevo
                </button>
              </div>
            ) : (
              <p>{resumen.citas.length}</p>
            )}
          </div>
          <div className="employee-services">
            <h3>Restricciones activas</h3>
            {resumen.cargando ? (
              <p role="status">Consultando restricciones…</p>
            ) : resumen.error ? (
              <p className="services-error" role="alert">No se pudieron consultar las restricciones.</p>
            ) : resumen.restricciones.length ? (
              <ul>
                {resumen.restricciones.map((restriccion) => (
                  <li key={restriccion.id}>
                    {restriccion.tipoRestriccion?.nombre || "Restricción"} · {mostrarFechaRestriccion(restriccion.fecha)} · {restriccion.todoElDia
                      ? "Todo el día"
                      : `${restriccion.horaInicio || "—"}–${restriccion.horaFin || "—"}`} · {mostrarMotivoRestriccion(restriccion.motivo)}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No tiene restricciones activas.</p>
            )}
          </div>
        </Card>
        </>
      ) : (
        <p className="services-message">No se encontró el empleado solicitado.</p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {empleado && !cargando && !error && esAdmin && (
          <>
            <Button asChild>
              <Link to={`/empleados/${id}/editar`}>Editar empleado</Link>
            </Button>
            <Button
              type="button"
              variant={empleado.activo ? "destructive" : "outline"}
              disabled={actualizandoEstado}
              onClick={alternarEstado}
            >
              {actualizandoEstado
                ? "Actualizando…"
                : empleado.activo ? "Desactivar empleado" : "Activar empleado"}
            </Button>
          </>
        )}
        {empleado && !cargando && !error && (esAdmin || idEmpleadoActual === Number(id)) && (
          <Button asChild>
            <Link to={`/empleados/${id}/agenda`}>Consultar agenda</Link>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link to="/empleados">Volver a empleados</Link>
        </Button>
      </div>
    </div>
  );
}

export default PaginaDetalleEmpleado;
