// Muestra al administrador las citas, horarios y restricciones del día.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table.jsx";
import { obtenerTokenSesion } from "../lib/session.js";
import { mostrarMotivoRestriccion } from "../lib/restriccionUtils.js";
import { consultarApi } from "../services/api.js";
import { obtenerAgendaDiaria, obtenerCitas } from "../services/catalogosService.js";

function fechaLocalHoy() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
}

function minutos(hora) {
  if (!hora) return null;
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

function hora(minuto) {
  return `${String(Math.floor(minuto / 60)).padStart(2, "0")}:${String(minuto % 60).padStart(2, "0")}`;
}

function nombreDia(fecha) {
  return new Intl.DateTimeFormat("es-CR", { weekday: "long" })
    .format(new Date(`${fecha}T12:00:00`))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function nombreUsuario(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido].filter(Boolean).join(" ");
}

function situacionTemporal(fecha, tramo) {
  const hoy = fechaLocalHoy();
  if (fecha < hoy) return "pasado";
  if (fecha > hoy) return "futuro";

  const ahora = new Date();
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  if (tramo.fin <= minutosActuales) return "pasado";
  if (tramo.inicio < minutosActuales) return "en curso";
  return "futuro";
}

function AgendaDiaria() {
  const token = obtenerTokenSesion();
  const [fecha, setFecha] = useState(fechaLocalHoy);
  const [agendaEmpleados, setAgendaEmpleados] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [esAdmin, setEsAdmin] = useState(false);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let sigueActivo = true;

    async function cargarAgenda() {
      setCargando(true);
      setError("");
      setEsAdmin(false);

      if (!token) {
        setCargando(false);
        return;
      }

      try {
        const usuario = await consultarApi("/usuarios/perfil", token);
        if (usuario.rol?.nombre !== "Administrador") {
          if (sigueActivo) setCargando(false);
          return;
        }
        if (sigueActivo) setEsAdmin(true);

        const [datosAgenda, citasRegistradas] = await Promise.all([
          obtenerAgendaDiaria(fecha),
          obtenerCitas(),
        ]);
        const restriccionesGenerales = datosAgenda.restriccionesGenerales || [];
        const agendas = (datosAgenda.empleados || []).map((empleado) => ({
          id: empleado.id,
          nombre: nombreUsuario(empleado.usuario),
          agenda: {
            citas: citasRegistradas.filter((cita) =>
              cita.fecha === fecha
              && Number(cita.empleadoId ?? cita.empleado?.id) === Number(empleado.id)
            ),
            restricciones: [
              ...(empleado.restricciones || []),
              ...restriccionesGenerales,
            ],
          },
        }));

        if (sigueActivo) {
          setEsAdmin(true);
          setAgendaEmpleados(agendas);
          setHorarios(datosAgenda.horarios || []);
        }
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarAgenda();
    return () => { sigueActivo = false; };
  }, [fecha, intento, token]);

  const horariosDelDia = useMemo(() => {
    const dia = nombreDia(fecha);
    return horarios.filter((horarioAtencion) =>
      horarioAtencion.activo && horarioAtencion.diaSemana?.nombre?.normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("es") === dia
    );
  }, [fecha, horarios]);

  const tramos = useMemo(() => {
    const puntos = new Set();
    for (const horarioAtencion of horariosDelDia) {
      const inicio = minutos(horarioAtencion.horaInicio);
      const fin = minutos(horarioAtencion.horaFin);
      if (inicio === null || fin === null) continue;
      puntos.add(inicio);
      puntos.add(fin);
      for (let punto = Math.ceil(inicio / 30) * 30; punto < fin; punto += 30) puntos.add(punto);
    }

    for (const { agenda } of agendaEmpleados) {
      for (const cita of agenda.citas || []) {
        const inicio = minutos(cita.horaInicio);
        const fin = minutos(cita.horaFin);
        if (inicio !== null) puntos.add(inicio);
        if (fin !== null) puntos.add(fin);
      }
      for (const restriccion of agenda.restricciones || []) {
        if (restriccion.todoElDia) continue;
        const inicio = minutos(restriccion.horaInicio);
        const fin = minutos(restriccion.horaFin);
        if (inicio !== null) puntos.add(inicio);
        if (fin !== null) puntos.add(fin);
      }
    }

    const ordenados = [...puntos].sort((a, b) => a - b);
    return ordenados.slice(0, -1).flatMap((inicio, indice) => {
      const fin = ordenados[indice + 1];
      const medio = (inicio + fin) / 2;
      const dentroAtencion = horariosDelDia.some((horarioAtencion) =>
        medio >= minutos(horarioAtencion.horaInicio) && medio < minutos(horarioAtencion.horaFin)
      );
      return dentroAtencion && fin > inicio ? [{ inicio, fin }] : [];
    });
  }, [agendaEmpleados, horariosDelDia]);

  function obtenerContenidoCelda(agenda, tramo) {
    const restriccion = (agenda.restricciones || []).find((item) => {
      if (item.todoElDia) return true;
      const inicio = minutos(item.horaInicio);
      const fin = minutos(item.horaFin);
      return inicio !== null && fin !== null && tramo.inicio < fin && tramo.fin > inicio;
    });
    const cita = (agenda.citas || []).find((item) =>
      tramo.inicio < minutos(item.horaFin) && tramo.fin > minutos(item.horaInicio)
    );

    if (restriccion && cita) {
      return {
        estado: "Cita y restricción",
        detalle: `${cita.servicio?.nombre || "Cita asignada"} · ${nombreUsuario(cita.cliente)} · ${cita.horaInicio}–${cita.horaFin}`,
        detalleRestriccion: restriccion.motivo
          ? mostrarMotivoRestriccion(restriccion.motivo)
          : restriccion.tipoRestriccion?.nombre || "Horario restringido",
        citaId: cita.id,
        estadoCita: cita.estadoCita?.nombre,
        estilo: "border-[#ead6d1] bg-[#fbefec] text-[#895b53]",
      };
    }

    if (restriccion) {
      return {
        estado: "Restricción",
        detalle: restriccion.motivo
          ? mostrarMotivoRestriccion(restriccion.motivo)
          : restriccion.tipoRestriccion?.nombre || "Horario restringido",
        estilo: "border-[#ead6d1] bg-[#fbefec] text-[#895b53]",
      };
    }

    if (cita) {
      const estadoCita = cita.estadoCita?.nombre || "Sin estado";
      const bloqueaDisponibilidad = cita.estadoCita?.bloqueaDisponibilidad !== false;

      if (!bloqueaDisponibilidad) {
        const horarioReservable = situacionTemporal(fecha, tramo) === "futuro";
        const etiquetaEstado = estadoCita === "Cancelada"
          ? `Cita cancelada${horarioReservable ? " · horario liberado" : ""}`
          : estadoCita === "Finalizada"
            ? `Cita finalizada${horarioReservable ? " · no bloquea el horario" : ""}`
            : `${estadoCita} · no bloquea el horario`;

        return {
          estado: etiquetaEstado,
          detalle: `${cita.servicio?.nombre || "Cita asignada"} · ${nombreUsuario(cita.cliente)} · ${cita.horaInicio}–${cita.horaFin}`,
          citaId: cita.id,
          estadoCita,
          estilo: estadoCita === "Cancelada"
            ? "border-[#ead6d1] bg-[#fbefec] text-[#895b53]"
            : "border-[#dce8df] bg-[#f2f7f3] text-[#476b51]",
        };
      }

      return {
        estado: cita.servicio?.nombre || "Cita asignada",
        detalle: `${nombreUsuario(cita.cliente)} · ${cita.horaInicio}–${cita.horaFin}`,
        citaId: cita.id,
        estadoCita,
        estilo: "border-[#d9cce3] bg-[#f3edf7] text-[#514263]",
      };
    }

    const situacion = situacionTemporal(fecha, tramo);
    if (situacion === "pasado") {
      return {
        estado: "Horario pasado",
        detalle: "",
        estilo: "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]",
      };
    }
    if (situacion === "en curso") {
      return {
        estado: "Horario en curso",
        detalle: "",
        estilo: "border-[#ead6d1] bg-[#fbefec] text-[#895b53]",
      };
    }
    return { estado: "Disponible", detalle: "", estilo: "border-[#dce8df] bg-[#f2f7f3] text-[#476b51]" };
  }

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="daily-agenda-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · PLANIFICACIÓN</p>
        <h1 id="daily-agenda-title">Agenda diaria del establecimiento</h1>
        <p>Consulta las citas de todos los estados, restricciones y espacios disponibles por empleado.</p>
        <label className="mt-4 inline-flex flex-col gap-2 text-left text-sm">
          <span>Fecha de consulta</span>
          <input type="date" required value={fecha} onChange={(event) => {
            if (event.target.value) setFecha(event.target.value);
          }} />
        </label>
        {fecha < fechaLocalHoy() && (
          <p className="mt-3 text-sm text-[var(--muted)]" role="note">
            Estás consultando una fecha pasada. Los horarios vacíos se muestran solo como información histórica y no están disponibles para reservar.
          </p>
        )}
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando agenda diaria…</p>
      ) : !token ? (
        <div className="services-message"><p>Inicia sesión como Administrador para consultar la agenda del establecimiento.</p><Link to="/login">Iniciar sesión</Link></div>
      ) : error ? (
        <div className="services-message services-error" role="alert"><p>No se pudo cargar la agenda: {error}</p><button type="button" onClick={() => setIntento((actual) => actual + 1)}>Intentar de nuevo</button></div>
      ) : !esAdmin ? (
        <p className="services-message" role="alert">Esta agenda está disponible únicamente para el Administrador.</p>
      ) : horariosDelDia.length === 0 ? (
        <p className="services-message">La clínica no tiene horario de atención para esta fecha.</p>
      ) : agendaEmpleados.length === 0 ? (
        <p className="services-message">No hay empleados activos para mostrar.</p>
      ) : tramos.length === 0 ? (
        <p className="services-message">No hay intervalos de atención que mostrar.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-[1] bg-[var(--card)]">Horario</TableHead>
                {agendaEmpleados.map((empleado) => <TableHead key={empleado.id}>{empleado.nombre || "Empleado"}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tramos.map((tramo) => (
                <TableRow key={`${tramo.inicio}-${tramo.fin}`}>
                  <TableHead className="sticky left-0 z-[1] whitespace-nowrap bg-[var(--card)]">{hora(tramo.inicio)}–{hora(tramo.fin)}</TableHead>
                  {agendaEmpleados.map((empleado) => {
                    const contenido = obtenerContenidoCelda(empleado.agenda, tramo);
                    return (
                      <TableCell className="min-w-48 align-top" key={empleado.id}>
                        <div className={`grid gap-1 rounded-lg border p-2 text-xs ${contenido.estilo}`}>
                          <Badge variant="secondary" className="w-fit">{contenido.estado}</Badge>
                          {contenido.detalle && <span>{contenido.detalle}</span>}
                          {contenido.detalleRestriccion && <span>Restricción: {contenido.detalleRestriccion}</span>}
                          {contenido.citaId && <Link className="underline" to={`/citas/${contenido.citaId}`}>Ver cita</Link>}
                          {contenido.estadoCita && <span>Estado: {contenido.estadoCita}</span>}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Button asChild className="mt-6" variant="outline"><Link to="/citas">Volver a citas</Link></Button>
    </div>
  );
}

export default AgendaDiaria;
