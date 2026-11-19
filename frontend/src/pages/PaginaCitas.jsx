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
import { obtenerCitas } from "../services/catalogosService.js";

function mostrarFecha(fecha) {
  if (!fecha) return "Fecha no disponible";

  const [anio, mes, dia] = fecha.split("-").map(Number);
  if (!anio || !mes || !dia) return "Fecha no disponible";

  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(anio, mes - 1, dia));
}

function obtenerNombre(usuario) {
  if (!usuario) return "No disponible";

  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ") || "No disponible";
}

function colorEstado(estado = "") {
  switch (estado.toLocaleLowerCase("es")) {
    case "pendiente":
      return "border-transparent bg-[#fff1d6] text-[#936521]";
    case "confirmada":
      return "border-transparent bg-[#e5efff] text-[#42628e]";
    case "finalizada":
      return "border-transparent bg-[#e6f2e9] text-[#3c7350]";
    case "cancelada":
      return "border-transparent bg-[#f5e8e6] text-[#945d56]";
    default:
      return "border-transparent bg-[#eee9e5] text-[#665a55]";
  }
}

function PaginaCitas() {
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarCitas() {
      setCargando(true);
      setError("");

      try {
        const datos = await obtenerCitas();
        if (sigueActivo) setCitas(datos);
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
      </section>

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
              </TableRow>
            </TableHeader>
            <TableBody>
              {citas.map((cita) => (
                <TableRow key={cita.id}>
                  <TableCell>{mostrarFecha(cita.fecha)}</TableCell>
                  <TableCell>{cita.horaInicio} – {cita.horaFin}</TableCell>
                  <TableCell className="font-medium">
                    {cita.servicio?.nombre || "No disponible"}
                  </TableCell>
                  <TableCell>{obtenerNombre(cita.empleado?.usuario)}</TableCell>
                  <TableCell>{obtenerNombre(cita.cliente)}</TableCell>
                  <TableCell>
                    <Badge
                      className={colorEstado(cita.estadoCita?.nombre)}
                      variant="secondary"
                    >
                      {cita.estadoCita?.nombre || "Sin estado"}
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

export default PaginaCitas;
