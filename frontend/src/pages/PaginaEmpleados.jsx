import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { obtenerEmpleados } from "../services/catalogosService.js";
import { useRolUsuario } from "../hooks/useRolUsuario.js";

function PaginaEmpleados() {
  const location = useLocation();
  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const rol = useRolUsuario();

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
          {empleados.map((empleado) => {
            const usuario = empleado.usuario || {};
            const nombre = [
              usuario.nombre,
              usuario.primerApellido,
              usuario.segundoApellido,
            ].filter(Boolean).join(" ");
            const servicios = empleado.servicios || [];

            return (
              <Card
                className="employee-card gap-0 py-0 ring-0"
                role="article"
                key={empleado.id}
              >
                <div className="employee-card-heading">
                  <span className="employee-avatar" aria-hidden="true">
                    {nombre ? nombre.charAt(0).toLocaleUpperCase("es") : "E"}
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
                <Button asChild className="mt-4" variant="outline">
                  <Link to={`/empleados/${empleado.id}`}>Ver detalle</Link>
                </Button>
              </Card>
            );
          })}
        </section>
      )}
    </div>
  );
}

export default PaginaEmpleados;
