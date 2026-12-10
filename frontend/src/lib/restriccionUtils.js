// Presenta fechas y motivos de restricciones en lenguaje claro.

// Presenta fechas sin desfases por zona horaria.
export function mostrarFechaRestriccion(fecha) {
  const [anio, mes, dia] = fecha.split("-").map(Number);

  if (!anio || !mes || !dia) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(anio, mes - 1, dia));
}

// Distingue si el bloqueo corresponde al negocio o a un empleado.
export function obtenerNombreEmpleado(empleado) {
  if (!empleado?.usuario) {
    return "Todo el establecimiento";
  }

  const usuario = empleado.usuario;
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

// Explica en lenguaje simple a quién deja sin disponibilidad cada tipo.
export function obtenerDescripcionRestriccion(restriccion) {
  const aplicaA = obtenerNombreEmpleado(restriccion.empleado);
  const tipo = restriccion.tipoRestriccion?.nombre;

  if (tipo === "Parcial por horas") {
    return `Bloquea solo el intervalo indicado para ${aplicaA}.`;
  }
  if (tipo === "Específica de empleado") {
    return `Solo ${aplicaA} no puede recibir citas durante este horario.`;
  }
  if (tipo === "General del establecimiento") {
    return "El horario queda bloqueado para todo el establecimiento.";
  }
  if (tipo === "Día completo") {
    return `Se bloquea toda la jornada para ${aplicaA}.`;
  }

  return `No se pueden agendar citas para ${aplicaA} durante la fecha y el horario indicados.`;
}

// Oculta las marcas técnicas que el seed agrega a los motivos de prueba.
export function mostrarMotivoRestriccion(motivo) {
  if (!motivo) return "No se indicó un motivo.";

  return mostrarTextoDemostracion(motivo);
}

// Presenta notas demo sin la marca técnica que agrega la semilla de datos.
export function mostrarTextoDemostracion(texto) {
  if (!texto) return "";

  return texto
    .replace(/^\[SB-DEMO(?:-[^\]]+)?\]\s*/i, "")
    .replace(/\s+de demostración(?=[.!?]?\s*$)/i, "")
    .trim();
}
