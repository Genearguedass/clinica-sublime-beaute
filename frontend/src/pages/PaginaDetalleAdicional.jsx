// Muestra los datos de un adicional y sus acciones permitidas.

import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { mostrarPrecio } from "../lib/servicioUtils.js";
import {
  cambiarEstadoServicioAdicional,
  obtenerServicioAdicionalPorId,
} from "../services/catalogosService.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";

function PaginaDetalleAdicional() {
  const { id } = useParams();
  const location = useLocation();
  const [adicional, setAdicional] = useState(null);
  const [esAdmin, setEsAdmin] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoEstado, setActualizandoEstado] = useState(false);
  const [errorEstado, setErrorEstado] = useState("");
  const [mensajeEstado, setMensajeEstado] = useState("");

  useEffect(() => {
    let sigueActivo = true;

    async function cargarAdicional() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerServicioAdicionalPorId(id);
        if (sigueActivo) setAdicional(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarAdicional();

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

  // Pide al API activar o desactivar el servicio adicional.
  const alternarEstado = async () => {
    setActualizandoEstado(true);
    setErrorEstado("");
    setMensajeEstado("");

    try {
      const adicionalActualizado = await cambiarEstadoServicioAdicional(
        id,
        !adicional.activo,
        obtenerTokenSesion()
      );
      setAdicional(adicionalActualizado);
      setMensajeEstado(adicionalActualizado.activo
        ? "Servicio adicional activado correctamente."
        : "Servicio adicional desactivado correctamente.");
    } catch (errorActualizacion) {
      setErrorEstado(errorActualizacion.message);
    } finally {
      setActualizandoEstado(false);
    }
  };

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="addon-detail-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="addon-detail-title">Detalle del servicio adicional</h1>
        <p>Consulta la información de esta opción complementaria.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando servicio adicional…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar el servicio adicional: {error}</p>
        </div>
      ) : adicional ? (
        <>
        {location.state?.mensajeExito && <p className="register-feedback mb-4" role="status">{location.state.mensajeExito}</p>}
        {mensajeEstado && <p className="register-feedback mb-4" role="status">{mensajeEstado}</p>}
        {errorEstado && <p className="register-field-error mb-4" role="alert">{errorEstado}</p>}
        <Card className="service-detail-card mx-auto w-full max-w-3xl flex-none gap-0 py-0 ring-0">
          <div className="service-detail-content">
            <Badge
              className={`service-status h-auto ${adicional.activo ? "is-active" : "is-inactive"}`}
              variant="secondary"
            >
              {adicional.activo ? "Activo" : "Inactivo"}
            </Badge>
            <h2>{adicional.nombre}</h2>
            <p>{adicional.descripcion || "No hay descripción disponible."}</p>
            <div className="service-detail-facts">
              <p>
                <span>Precio</span>
                <strong>{mostrarPrecio(adicional.precio)}</strong>
              </p>
            </div>
          </div>
        </Card>
        </>
      ) : (
        <p className="services-message">No se encontró el servicio adicional solicitado.</p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {adicional && !cargando && !error && esAdmin && (
          <>
            <Button asChild>
              <Link to={`/adicionales/${id}/editar`}>Editar servicio adicional</Link>
            </Button>
            <Button
              type="button"
              variant={adicional.activo ? "destructive" : "outline"}
              disabled={actualizandoEstado}
              onClick={alternarEstado}
            >
              {actualizandoEstado
                ? "Actualizando…"
                : adicional.activo ? "Desactivar adicional" : "Activar adicional"}
            </Button>
          </>
        )}
        <Button asChild variant="outline">
          <Link to="/adicionales">Volver a servicios adicionales</Link>
        </Button>
      </div>
    </div>
  );
}

export default PaginaDetalleAdicional;
