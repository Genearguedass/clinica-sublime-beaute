// Lista los servicios adicionales y sus acciones disponibles.

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { mostrarPrecio } from "../lib/servicioUtils.js";
import { obtenerServiciosAdicionales } from "../services/catalogosService.js";
import { useRolUsuario } from "../hooks/useRolUsuario.js";

function PaginaServiciosAdicionales() {
  const location = useLocation();
  const [adicionales, setAdicionales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [orden, setOrden] = useState("nombre-asc");
  const rol = useRolUsuario();
  const adicionalesOrdenados = useMemo(() => {
    const copia = [...adicionales];
    copia.sort((a, b) => {
      if (orden === "nombre-desc") return b.nombre.localeCompare(a.nombre, "es");
      if (orden === "precio-asc") return Number(a.precio) - Number(b.precio);
      if (orden === "precio-desc") return Number(b.precio) - Number(a.precio);
      return a.nombre.localeCompare(b.nombre, "es");
    });
    return copia;
  }, [adicionales, orden]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarAdicionales() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerServiciosAdicionales();
        if (sigueActivo) {
          setAdicionales(datos);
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

    cargarAdicionales();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="addons-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="addons-title">Servicios adicionales</h1>
        <p>Opciones que puedes agregar a tu cita.</p>
        {rol === "Administrador" && (
          <Button asChild className="mt-5">
            <Link to="/adicionales/nuevo">Crear servicio adicional</Link>
          </Button>
        )}
      </section>

      {location.state?.mensajeExito && (
        <p className="register-feedback" role="status">
          {location.state.mensajeExito}
        </p>
      )}

      {!cargando && !error && adicionales.length > 0 && (
        <div className="mb-5 flex items-center gap-3">
          <label htmlFor="addons-sort" className="text-sm font-medium text-[var(--coffee)]">Ordenar por</label>
          <select
            id="addons-sort"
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
        <p className="services-message" role="status">Cargando servicios adicionales…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los servicios adicionales: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : adicionales.length === 0 ? (
        <p className="services-message">
          No hay servicios adicionales registrados por el momento.
        </p>
      ) : (
        <section className="services-catalog" aria-label="Servicios adicionales disponibles">
          {adicionalesOrdenados.map((adicional, indice) => (
            <article className="service-detail-card" key={adicional.id}>
              <div className="service-detail-content">
                <span className="service-detail-number">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                <span className={`service-status ${adicional.activo ? "is-active" : "is-inactive"}`}>
                  {adicional.activo ? "Activo" : "Inactivo"}
                </span>
                <h2>{adicional.nombre}</h2>
                <p>{adicional.descripcion}</p>
                <div className="service-detail-facts">
                  <p>
                    <span>Precio</span>
                    <strong>{mostrarPrecio(adicional.precio)}</strong>
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="outline">
                    <Link to={`/adicionales/${adicional.id}`}>Ver detalle</Link>
                  </Button>
                  {rol === "Administrador" && (
                    <Button asChild>
                      <Link to={`/adicionales/${adicional.id}/editar`}>Editar</Link>
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default PaginaServiciosAdicionales;
