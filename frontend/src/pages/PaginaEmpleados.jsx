// Lista los empleados y muestra las acciones disponibles.

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { obtenerEmpleados } from "../services/catalogosService.js";
import { useRolUsuario } from "../hooks/useRolUsuario.js";
import { obtenerImagenEmpleado } from "../lib/empleadoUtils.js";

function PaginaEmpleados() {
  const location = useLocation();
  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [orden, setOrden] = useState("nombre-asc");
  const rol = useRolUsuario();
  const empleadosOrdenados = useMemo(() => {
    const obtenerNombreCompleto = (empleado) => [
      empleado.usuario?.nombre,
      empleado.usuario?.primerApellido,
      empleado.usuario?.segundoApellido,
    ].filter(Boolean).join(" ");
    return [...empleados].sort((a, b) => {
      const nombreA = obtenerNombreCompleto(a);
      const nombreB = obtenerNombreCompleto(b);
      if (orden === "nombre-desc") return nombreB.localeCompare(nombreA, "es");
      if (orden === "especialidad") {
        return (a.especialidad?.nombre || "").localeCompare(b.especialidad?.nombre || "", "es");
      }
      return nombreA.localeCompare(nombreB, "es");
    });
  }, [empleados, orden]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarEmpleados() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerEmpleados();
        if (sigueActivo) {
          setEmpleados(datos);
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

    cargarEmpleados();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="employees-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · EQUIPO</p>
        <h1 id="employees-title">Empleados</h1>
        <p>Consulta el personal y los servicios que tiene asignados.</p>
        {rol === "Administrador" && (
          <Button asChild className="mt-5">
            <Link to="/empleados/nuevo">Crear empleado</Link>
          </Button>
        )}
      </section>

      {location.state?.mensajeExito && (
        <p className="register-feedback" role="status">
          {location.state.mensajeExito}
        </p>
      )}

      {!cargando && !error && empleados.length > 0 && (
        <div className="mb-5 flex items-center gap-3">
          <label htmlFor="employees-sort" className="text-sm font-medium text-[var(--coffee)]">Ordenar por</label>
          <select
            id="employees-sort"
            className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm"
            value={orden}
            onChange={(event) => setOrden(event.target.value)}
          >
            <option value="nombre-asc">Nombre: A a Z</option>
            <option value="nombre-desc">Nombre: Z a A</option>
            <option value="especialidad">Especialidad: A a Z</option>
          </select>
        </div>
      )}

      {cargando ? (
        <p className="services-message" role="status">Cargando empleados…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los empleados: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : empleados.length === 0 ? (
        <p className="services-message">No hay empleados registrados por el momento.</p>
      ) : (
        <section className="employees-grid" aria-label="Personal de la clínica">
          {empleadosOrdenados.map((empleado) => {
            const usuario = empleado.usuario || {};
            const nombre = [
              usuario.nombre,
              usuario.primerApellido,
              usuario.segundoApellido,
            ].filter(Boolean).join(" ");
            const servicios = empleado.servicios || [];
            const imagenEmpleado = obtenerImagenEmpleado(empleado);

            return (
              <Card
                className="employee-card gap-0 py-0 ring-0"
                role="article"
                key={empleado.id}
              >
                <div className="employee-card-heading">
                  <span className={`employee-avatar ${imagenEmpleado ? "has-photo" : ""}`} aria-hidden="true">
                    {imagenEmpleado
                      ? <img className="employee-avatar-photo" src={imagenEmpleado} alt="" />
                      : nombre ? nombre.charAt(0).toLocaleUpperCase("es") : "E"}
                  </span>
                  <Badge
                    className={`service-status h-auto ${empleado.activo ? "is-active" : "is-inactive"}`}
                    variant="secondary"
                  >
                    {empleado.activo ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <h2>{nombre || "Nombre no disponible"}</h2>
                <p className="employee-specialty">
                  {empleado.especialidad?.nombre || "Especialidad no indicada"}
                </p>
                <p className="employee-description">
                  {empleado.descripcion || "Sin descripción disponible."}
                </p>
                <div className="employee-services">
                  <h3>Servicios asignados</h3>
                  {servicios.length > 0 ? (
                    <ul>
                      {servicios.map((servicio) => (
                        <li key={servicio.id}>{servicio.nombre}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No tiene servicios asignados.</p>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="outline">
                    <Link to={`/empleados/${empleado.id}`}>Ver detalle</Link>
                  </Button>
                  {rol === "Administrador" && (
                    <Button asChild>
                      <Link to={`/empleados/${empleado.id}/editar`}>Editar</Link>
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </section>
      )}
    </div>
  );
}

export default PaginaEmpleados;
