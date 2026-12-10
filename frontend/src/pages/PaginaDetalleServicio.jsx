// Muestra la información, imagen y estado de un servicio.

import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  mostrarDuracion,
  mostrarPrecio,
  obtenerImagenServicio,
  usarImagenLocalSiFalla,
} from "../lib/servicioUtils.js";
import { cambiarEstadoServicio, obtenerServicioPorId } from "../services/catalogosService.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";

function PaginaDetalleServicio() {
  const { id } = useParams();
  const location = useLocation();
  const [esAdmin, setEsAdmin] = useState(false);
  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoEstado, setActualizandoEstado] = useState(false);
  const [errorEstado, setErrorEstado] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");

  useEffect(() => {
    let sigueActivo = true;

    async function cargarServicio() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerServicioPorId(id);
        if (sigueActivo) setServicio(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarServicio();

    return () => {
      sigueActivo = false;
    };
  }, [id]);

  useEffect(() => {
    let sigueActivo = true;
    const token = obtenerTokenSesion();
    if (!token) return undefined;

    consultarApi("/usuarios/perfil", token)
      .then((usuario) => {
        if (sigueActivo) setEsAdmin(usuario.rol?.nombre === "Administrador");
      })
      .catch(() => {
        if (sigueActivo) setEsAdmin(false);
      });

    return () => { sigueActivo = false; };
  }, []);

  // Pide al API activar o desactivar el servicio.
  const alternarEstado = async () => {
    const token = obtenerTokenSesion();
    setActualizandoEstado(true);
    setErrorEstado("");
    setMensajeEstado("");

    try {
      const servicioActualizado = await cambiarEstadoServicio(id, !servicio.activo, token);
      setServicio(servicioActualizado);
      setMensajeEstado(servicioActualizado.activo
        ? "Servicio activado correctamente."
        : "Servicio desactivado correctamente.");
    } catch (errorActualizacion) {
      setErrorEstado(errorActualizacion.message);
    } finally {
      setActualizandoEstado(false);
    }
  };

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="service-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="service-detail-title">Detalle del tratamiento</h1>
        <p>Consulta la información del servicio seleccionado.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando servicio…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar el servicio: {error}</p>
        </div>
      ) : servicio ? (
        <>
        {location.state?.mensajeExito && <p className="register-feedback mb-4" role="status">{location.state.mensajeExito}</p>}
        {mensajeEstado && <p className="register-feedback mb-4" role="status">{mensajeEstado}</p>}
        {errorEstado && <p className="register-field-error mb-4" role="alert">{errorEstado}</p>}
        <Card className="service-detail-card mx-auto w-full max-w-3xl flex-none gap-0 py-0 ring-0">
          <img
            className="service-detail-image"
            src={obtenerImagenServicio(servicio)}
            alt={`Imagen de ${servicio.nombre}`}
            onError={(event) => usarImagenLocalSiFalla(event, servicio)}
          />
          <div className="service-detail-content">
            <Badge
              className={`service-status h-auto ${servicio.activo ? "is-active" : "is-inactive"}`}
              variant="secondary"
            >
              {servicio.activo ? "Activo" : "Inactivo"}
            </Badge>
            <h2>{servicio.nombre}</h2>
            <p>{servicio.descripcion || "No hay descripción disponible."}</p>
            {servicio.especialidad?.nombre && (
              <p className="mt-3">Especialidad: {servicio.especialidad.nombre}</p>
            )}
            <div className="service-detail-facts">
              <p>
                <span>Precio base</span>
                <strong>{mostrarPrecio(servicio.precioBase)}</strong>
              </p>
              <p>
                <span>Duración</span>
                <strong>{mostrarDuracion(servicio.duracionMinutos)}</strong>
              </p>
            </div>
          </div>
        </Card>
        </>
      ) : (
        <p className="services-message">No se encontró el servicio solicitado.</p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {servicio && !cargando && !error && esAdmin && (
          <>
            <Button asChild>
              <Link to={`/servicios/${id}/editar`}>Editar servicio</Link>
            </Button>
            <Button
              type="button"
              variant={servicio.activo ? "destructive" : "outline"}
              disabled={actualizandoEstado}
              onClick={alternarEstado}
            >
              {actualizandoEstado
                ? "Actualizando…"
                : servicio.activo ? "Desactivar servicio" : "Activar servicio"}
            </Button>
          </>
        )}
        <Button asChild variant="outline">
          <Link to="/servicios">Volver al catálogo</Link>
        </Button>
      </div>
    </div>
  );
}

export default PaginaDetalleServicio;
