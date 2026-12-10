// Lista los servicios y permite ordenarlos y consultar su detalle.

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Card } from "../components/ui/card.jsx";
import { Button } from "../components/ui/button.jsx";
import {
  mostrarDuracion,
  mostrarPrecio,
  obtenerImagenServicio,
  usarImagenLocalSiFalla,
} from "../lib/servicioUtils.js";
import { obtenerServicios } from "../services/catalogosService.js";
import { useRolUsuario } from "../hooks/useRolUsuario.js";

function PaginaServicios() {
  const location = useLocation();
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [orden, setOrden] = useState("nombre-asc");
  const rol = useRolUsuario();
  const serviciosOrdenados = useMemo(() => {
    const copia = [...servicios];
    copia.sort((a, b) => {
      if (orden === "nombre-desc") return b.nombre.localeCompare(a.nombre, "es");
      if (orden === "precio-asc") return Number(a.precioBase) - Number(b.precioBase);
      if (orden === "precio-desc") return Number(b.precioBase) - Number(a.precioBase);
      return a.nombre.localeCompare(b.nombre, "es");
    });
    return copia;
  }, [orden, servicios]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarServicios() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerServicios();
        if (sigueActivo) {
          setServicios(datos);
        }
      } catch (errorConsulta) {
        if (sigueActivo) {
          setError(errorConsulta.message);
        }
      } finally {
        if (sigueActivo) {
          setCargando(false);
        }
      }
    }

    cargarServicios();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="services-page-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="services-page-title">Tratamientos para tu bienestar</h1>
        <p>Conoce las áreas de atención estética de nuestra clínica.</p>
        {rol === "Administrador" && (
          <Button asChild className="mt-5">
            <Link to="/servicios/nuevo">Crear servicio</Link>
          </Button>
        )}
      </section>

      {location.state?.mensajeExito && (
        <p className="register-feedback" role="status">
          {location.state.mensajeExito}
        </p>
      )}

      {!cargando && !error && servicios.length > 0 && (
        <div className="mb-5 flex items-center gap-3">
          <label htmlFor="services-sort" className="text-sm font-medium text-[var(--coffee)]">Ordenar por</label>
          <select
            id="services-sort"
            className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm"
            value={orden}
            onChange={(event) => setOrden(event.target.value)}
          >
            <option value="nombre-asc">Nombre: A a Z</option>
            <option value="nombre-desc">Nombre: Z a A</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
        </div>
      )}

      {cargando ? (
        <p className="services-message" role="status">Cargando servicios…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los servicios: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : servicios.length === 0 ? (
        <p className="services-message">No hay servicios registrados por el momento.</p>
      ) : (
        <section className="services-catalog" aria-label="Servicios de la clínica">
          {serviciosOrdenados.map((servicio, indice) => (
            <Card
              className="service-detail-card gap-0 py-0 ring-0"
              role="article"
              key={servicio.id}
            >
              <img
                className="service-detail-image"
                src={obtenerImagenServicio(servicio)}
                alt={`Imagen de ${servicio.nombre}`}
                onError={(event) => usarImagenLocalSiFalla(event, servicio)}
              />
              <div className="service-detail-content">
                <span className="service-detail-number">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                <Badge
                  className={`service-status h-auto ${servicio.activo ? "is-active" : "is-inactive"}`}
                  variant="secondary"
                >
                  {servicio.activo ? "Activo" : "Inactivo"}
                </Badge>
                <h2>{servicio.nombre}</h2>
                <p>{servicio.descripcion}</p>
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
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button className="cursor-pointer" variant="outline" asChild>
                    <Link to={`/servicios/${servicio.id}`}>Ver detalle</Link>
                  </Button>
                  {rol === "Administrador" && (
                    <Button asChild>
                      <Link to={`/servicios/${servicio.id}/editar`}>Editar</Link>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </section>
      )}

      <Link className="services-back-link" to="/">Volver al inicio</Link>
    </div>
  );
}

export default PaginaServicios;
