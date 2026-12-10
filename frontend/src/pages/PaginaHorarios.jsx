import { useEffect, useMemo, useState } from "react";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { MensajeEstado } from "../components/ui/mensaje-estado.jsx";
import { Link } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table.jsx";
import { obtenerHorarios } from "../services/catalogosService.js";

function PaginaHorarios() {
  const [horarios, setHorarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [orden, setOrden] = useState("dia-asc");
  const horariosOrdenados = useMemo(() => [...horarios].sort((a, b) => {
    if (orden === "dia-desc") return Number(b.diaSemana?.numeroOrden || 0) - Number(a.diaSemana?.numeroOrden || 0);
    if (orden === "hora-asc") return a.horaInicio.localeCompare(b.horaInicio);
    if (orden === "hora-desc") return b.horaInicio.localeCompare(a.horaInicio);
    return Number(a.diaSemana?.numeroOrden || 0) - Number(b.diaSemana?.numeroOrden || 0);
  }), [horarios, orden]);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarHorarios() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerHorarios();
        if (sigueActivo) {
          setHorarios(datos);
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

    cargarHorarios();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="schedules-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · ATENCIÓN</p>
        <h1 id="schedules-title">Horarios de atención</h1>
        <p>Consulta los días y las horas de atención de la clínica.</p>
      </section>

      {!cargando && !error && horarios.length > 0 && (
        <div className="mb-5 flex items-center gap-3">
          <label htmlFor="schedules-sort" className="text-sm font-medium text-[var(--coffee)]">Ordenar por</label>
          <select
            id="schedules-sort"
            className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm"
            value={orden}
            onChange={(event) => setOrden(event.target.value)}
          >
            <option value="dia-asc">Día: lunes a domingo</option>
            <option value="dia-desc">Día: domingo a lunes</option>
            <option value="hora-asc">Hora: más temprano</option>
            <option value="hora-desc">Hora: más tarde</option>
          </select>
        </div>
      )}

      {cargando ? (
        <MensajeEstado>Cargando horarios…</MensajeEstado>
      ) : error ? (
        <MensajeEstado tipo="error">
          <p>No se pudieron cargar los horarios: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </MensajeEstado>
      ) : horarios.length === 0 ? (
        <MensajeEstado tipo="vacio">No hay horarios registrados por el momento.</MensajeEstado>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <Table className="min-w-[560px]">
            <TableCaption>Horarios de atención registrados.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Día</TableHead>
                <TableHead>Hora de inicio</TableHead>
                <TableHead>Hora de cierre</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {horariosOrdenados.map((horario) => (
                <TableRow key={horario.id}>
                  <TableCell className="font-medium">
                    {horario.diaSemana?.nombre || "Día no disponible"}
                  </TableCell>
                  <TableCell>{horario.horaInicio || "No disponible"}</TableCell>
                  <TableCell>{horario.horaFin || "No disponible"}</TableCell>
                  <TableCell>
                    <Badge
                      className={horario.activo
                        ? "border-transparent bg-[#e6f2e9] text-[#3c7350]"
                        : "border-transparent bg-[#f5e8e6] text-[var(--rose-text)]"}
                      variant="secondary"
                    >
                      {horario.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/horarios/${horario.id}`}>Ver detalle</Link>
                    </Button>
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

export default PaginaHorarios;
