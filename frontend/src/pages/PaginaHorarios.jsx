import { useEffect, useState } from "react";
import { Badge } from "../components/ui/badge.jsx";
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

      {cargando ? (
        <p className="services-message" role="status">Cargando horarios…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los horarios: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : horarios.length === 0 ? (
        <p className="services-message">No hay horarios registrados por el momento.</p>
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
              </TableRow>
            </TableHeader>
            <TableBody>
              {horarios.map((horario) => (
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
                        : "border-transparent bg-[#f5e8e6] text-[#945d56]"}
                      variant="secondary"
                    >
                      {horario.activo ? "Activo" : "Inactivo"}
                    </Badge>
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
