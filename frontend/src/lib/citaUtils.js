// Formatea fechas, nombres, montos, duraciones y estados de citas.

// Presenta fechas del API sin aplicar desfases por zona horaria.
export function mostrarFechaCita(fecha) {
  if (!fecha) return "Fecha no disponible";

  const [anio, mes, dia] = fecha.split("-").map(Number);
  if (!anio || !mes || !dia) return "Fecha no disponible";

  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(anio, mes - 1, dia));
}

// Arma el nombre que se muestra para clientes y empleados.
export function obtenerNombreUsuario(usuario) {
  if (!usuario) return "No disponible";

  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ") || "No disponible";
}

// Presenta montos en colones costarricenses.
export function mostrarMontoCita(monto) {
  const valor = Number(monto);
  if (!Number.isFinite(valor)) return "No disponible";

  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    maximumFractionDigits: 0,
  }).format(valor);
}

// Presenta la duración en minutos u horas.
export function mostrarDuracionCita(minutos) {
  const duracion = Number(minutos);
  if (!Number.isFinite(duracion)) return "No disponible";
  if (duracion < 60) return `${duracion} min`;

  const horas = Math.floor(duracion / 60);
  const restantes = duracion % 60;
  return restantes ? `${horas} h ${restantes} min` : `${horas} h`;
}

// Colorea el estado de la cita para distinguirlo en el listado y el detalle.
export function colorEstadoCita(estado = "") {
  switch (estado.toLocaleLowerCase("es")) {
    case "pendiente":
      return "border-transparent bg-[#fff1d6] text-[#936521]";
    case "confirmada":
      return "border-transparent bg-[#e5efff] text-[#42628e]";
    case "finalizada":
      return "border-transparent bg-[#e6f2e9] text-[#3c7350]";
    case "cancelada":
      return "border-transparent bg-[#f5e8e6] text-[var(--rose-text)]";
    default:
      return "border-transparent bg-[#eee9e5] text-[#665a55]";
  }
}
