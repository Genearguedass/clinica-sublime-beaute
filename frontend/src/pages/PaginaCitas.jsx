// Lista las citas que puede consultar el usuario según su rol.

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table.jsx";
import {
  obtenerCitas,
  obtenerCitasPorCliente,
  obtenerCitasPorEmpleado,
} from "../services/catalogosService.js";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import {
  colorEstadoCita,
  mostrarFechaCita,
  obtenerNombreUsuario,
} from "../lib/citaUtils.js";

function PaginaCitas() {
  const location = useLocation();
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [esAdmin, setEsAdmin] = useState(false);
  const [esEmpleado, setEsEmpleado] = useState(false);
  const [idUsuarioActual, setIdUsuarioActual] = useState(null);
  const [puedeCrear, setPuedeCrear] = useState(false);
  const [orden, setOrden] = useState("fecha-desc");
  const citasOrdenadas = useMemo(() => [...citas].sort((a, b) => {
    if (orden === "fecha-asc") return a.fecha.localeCompare(b.fecha) || a.horaInicio.localeCompare(b.horaInicio);
    if (orden === "cliente") return obtenerNombreUsuario(a.cliente).localeCompare(obtenerNombreUsuario(b.cliente), "es");
    if (orden === "estado") return (a.estadoCita?.nombre || "").localeCompare(b.estadoCita?.nombre || "", "es");
    return b.fecha.localeCompare(a.fecha) || a.horaInicio.localeCompare(b.horaInicio);
  }), [citas, orden]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarCitas() {
      setCargando(true);
      setError("");

      try {
        const token = obtenerTokenSesion();
        if (!token) throw new Error("Inicia sesión para consultar tus citas.");

        const usuario = await consultarApi("/usuarios/perfil", token);
        let datos;
        if (usuario.rol?.nombre === "Administrador") {
          datos = await obtenerCitas();
        } else if (usuario.rol?.nombre === "Empleado") {
          if (!usuario.empleado?.id) throw new Error("La cuenta no está asociada a un empleado.");
          datos = await obtenerCitasPorEmpleado(usuario.empleado.id);
        } else if (usuario.rol?.nombre === "Cliente") {
          datos = await obtenerCitasPorCliente(usuario.id);
        } else {
          throw new Error("El rol de la cuenta no puede consultar citas.");
        }

        if (sigueActivo) {
          setCitas(datos);
          setEsAdmin(usuario.rol?.nombre === "Administrador");
          setEsEmpleado(usuario.rol?.nombre === "Empleado");
          setIdUsuarioActual(usuario.id);
          setPuedeCrear(["Administrador", "Empleado"].includes(usuario.rol?.nombre));
        }
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarCitas();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="appointments-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · AGENDA</p>
        <h1 id="appointments-title">Citas</h1>
        <p>Consulta las citas registradas y su estado actual.</p>
        {(puedeCrear || esAdmin) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {puedeCrear && (
              <Button asChild>
                <Link to="/citas/calculo">Calcular costo y duración</Link>
              </Button>
            )}
            {esAdmin && (
              <Button asChild variant="outline">
                <Link to="/agenda-diaria">Agenda diaria</Link>
              </Button>
            )}
          </div>
        )}
      </section>

      {location.state?.mensajeExito && (
        <p className="register-feedback" role="status">
          {location.state.mensajeExito}
        </p>
      )}

      {!cargando && !error && citas.length > 0 && (
        <div className="mb-5 flex items-center gap-3">
          <label htmlFor="appointments-sort" className="text-sm font-medium text-[var(--coffee)]">Ordenar por</label>
          <select
            id="appointments-sort"
            className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm"
            value={orden}
            onChange={(event) => setOrden(event.target.value)}
          >
            <option value="fecha-desc">Fecha: más recientes</option>
            <option value="fecha-asc">Fecha: más antiguas</option>
            <option value="cliente">Cliente: A a Z</option>
            <option value="estado">Estado: A a Z</option>
          </select>
        </div>
      )}

      {cargando ? (
        <p className="services-message" role="status">Cargando citas…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar las citas: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : citas.length === 0 ? (
        <p className="services-message">No hay citas registradas por el momento.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <Table className="min-w-[760px]">
            <TableCaption>Citas registradas en el sistema.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Horario</TableHead>
                <TableHead>Servicio</TableHead>
                <TableHead>Empleado</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {citasOrdenadas.map((cita) => (
                <TableRow key={cita.id}>
                  <TableCell>{mostrarFechaCita(cita.fecha)}</TableCell>
                  <TableCell>{cita.horaInicio} – {cita.horaFin}</TableCell>
                  <TableCell className="font-medium">
                    {cita.servicio?.nombre || "No disponible"}
                  </TableCell>
                  <TableCell>{obtenerNombreUsuario(cita.empleado?.usuario)}</TableCell>
                  <TableCell>{obtenerNombreUsuario(cita.cliente)}</TableCell>
                  <TableCell>
                    <Badge
                      className={colorEstadoCita(cita.estadoCita?.nombre)}
                      variant="secondary"
                    >
                      {cita.estadoCita?.nombre || "Sin estado"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link to={`/citas/${cita.id}`}>Ver</Link>
                      </Button>
                      {cita.estadoCita?.permiteEdicion && (esAdmin || (esEmpleado && Number(idUsuarioActual) === Number(cita.empleado?.usuario?.id))) && (
                        <Button asChild size="sm">
                          <Link to={`/citas/${cita.id}/editar`}>Editar</Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default PaginaCitas;
