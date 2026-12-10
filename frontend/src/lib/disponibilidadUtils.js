// Calcula fechas, horas y espacios disponibles sin consultar el API.

// Devuelve la fecha de hoy en formato AAAA-MM-DD, según la hora local.
export function fechaLocalActual() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

// Suma la duración al inicio y devuelve la hora final, o vacío si pasa de medianoche.
export function calcularHoraFin(horaInicio, duracionMinutos) {
  if (!horaInicio || !duracionMinutos) return "";
  const [horas, minutos] = horaInicio.split(":").map(Number);
  const total = horas * 60 + minutos + Number(duracionMinutos);
  if (total >= 24 * 60) return "";
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// Convierte una hora HH:mm en minutos para poder comparar intervalos.
export function horaAMinutos(hora) {
  if (!hora) return null;
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
}

// Convierte los minutos desde medianoche al formato HH:mm.
export function minutosAHora(minutos) {
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
}

// Obtiene el nombre normalizado del día para compararlo con los horarios del API.
export function nombreDia(fecha) {
  return new Intl.DateTimeFormat("es-CR", { weekday: "long" })
    .format(new Date(`${fecha}T12:00:00`))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

// Genera horas de inicio que caben en el horario y no se cruzan con citas ni bloqueos.
export function obtenerHorariosDisponibles({
  fecha,
  duracionMinutos,
  horarios = [],
  citas = [],
  restricciones = [],
  citaIdExcluir,
}) {
  if (!fecha || !Number(duracionMinutos)) return [];

  const horariosDelDia = horarios.filter((horario) =>
    horario.activo && horario.diaSemana?.nombre?.normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es") === nombreDia(fecha)
  );
  const citasOcupadas = citas.filter((cita) =>
    Number(cita.id) !== Number(citaIdExcluir) &&
    cita.estadoCita?.bloqueaDisponibilidad !== false
  );
  const bloqueos = [
    ...citasOcupadas.map((cita) => ({
      inicio: horaAMinutos(cita.horaInicio),
      fin: horaAMinutos(cita.horaFin),
    })),
    ...restricciones.map((restriccion) => ({
      inicio: restriccion.todoElDia ? 0 : horaAMinutos(restriccion.horaInicio),
      fin: restriccion.todoElDia ? 24 * 60 : horaAMinutos(restriccion.horaFin),
    })),
  ];

  const disponibles = [];
  for (const horario of horariosDelDia) {
    const inicioHorario = horaAMinutos(horario.horaInicio);
    const finHorario = horaAMinutos(horario.horaFin);
    if (inicioHorario === null || finHorario === null) continue;

    let inicio = Math.ceil(inicioHorario / 15) * 15;
    while (inicio + Number(duracionMinutos) <= finHorario) {
      const fin = inicio + Number(duracionMinutos);
      const ocupado = bloqueos.some((bloqueo) =>
        bloqueo.inicio !== null && bloqueo.fin !== null &&
        inicio < bloqueo.fin && fin > bloqueo.inicio
      );
      const ahora = new Date();
      const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
      const esHorarioFuturo = fecha !== fechaLocalActual() || inicio > minutosActuales;

      if (!ocupado && esHorarioFuturo) disponibles.push(minutosAHora(inicio));
      inicio += 15;
    }
  }

  return [...new Set(disponibles)];
}
