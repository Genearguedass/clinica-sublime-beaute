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
