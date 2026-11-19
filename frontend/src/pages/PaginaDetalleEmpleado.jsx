import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { obtenerEmpleadoPorId } from "../services/catalogosService.js";

function obtenerNombre(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function PaginaDetalleEmpleado() {
  const { id } = useParams();
  const [empleado, setEmpleado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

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

  const nombre = obtenerNombre(empleado?.usuario) || "Nombre no disponible";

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
        <Card className="employee-card mx-auto w-full max-w-3xl gap-0 py-0 ring-0">
          <div className="employee-card-heading">
            <span className="employee-avatar" aria-hidden="true">
              {nombre.charAt(0).toLocaleUpperCase("es")}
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
        </Card>
      ) : (
        <p className="services-message">No se encontró el empleado solicitado.</p>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/empleados">Volver a empleados</Link>
      </Button>
      {empleado && !cargando && !error && (
        <Button asChild className="ml-3 mt-6">
          <Link to={`/empleados/${id}/agenda`}>Consultar agenda</Link>
        </Button>
      )}
    </div>
  );
}

export default PaginaDetalleEmpleado;
