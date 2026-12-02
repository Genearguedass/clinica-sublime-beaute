import { actualizarApi, consultarApi, enviarApi, modificarApi } from "./api.js";

// Obtiene los servicios disponibles en el API.
export function obtenerServicios() {
  return consultarApi("/servicios");
}

// Obtiene el detalle de un servicio mediante su identificador.
export function obtenerServicioPorId(id) {
  return consultarApi(`/servicios/${id}`);
}

// Crea un servicio con los datos validados del formulario.
export function crearServicio(datos) {
  return enviarApi("/servicios", datos);
}

// Actualiza todos los datos editables de un servicio.
export function actualizarServicio(id, datos, token) {
  return actualizarApi(`/servicios/${id}`, datos, token);
}

// Activa o desactiva un servicio.
export function cambiarEstadoServicio(id, activo, token) {
  return modificarApi(`/servicios/${id}/estado`, { activo }, token);
}

// Obtiene los servicios adicionales registrados.
export function obtenerServiciosAdicionales() {
  return consultarApi("/servicios-adicionales");
}

// Obtiene el detalle de un servicio adicional mediante su identificador.
export function obtenerServicioAdicionalPorId(id) {
  return consultarApi(`/servicios-adicionales/${id}`);
}

// Crea un servicio adicional en el API.
export function crearServicioAdicional(datos) {
  return enviarApi("/servicios-adicionales", datos);
}

// Actualiza los datos editables de un servicio adicional.
export function actualizarServicioAdicional(id, datos, token) {
  return actualizarApi(`/servicios-adicionales/${id}`, datos, token);
}

// Activa o desactiva un servicio adicional.
export function cambiarEstadoServicioAdicional(id, activo, token) {
  return modificarApi(`/servicios-adicionales/${id}/estado`, { activo }, token);
}

// Obtiene los empleados registrados.
export function obtenerEmpleados() {
  return consultarApi("/empleados");
}

// Obtiene usuarios de un rol para ofrecer solo cuentas ya registradas.
export function obtenerUsuariosPorRol(rol) {
  return consultarApi(`/usuarios?rol=${encodeURIComponent(rol)}`);
}

// Obtiene el detalle de un empleado mediante su identificador.
export function obtenerEmpleadoPorId(id) {
  return consultarApi(`/empleados/${id}`);
}

// Crea un empleado y asigna sus servicios.
export function crearEmpleado(datos) {
  return enviarApi("/empleados", datos);
}

// Actualiza los datos y reemplaza la asignación de servicios del empleado.
export function actualizarEmpleado(id, datos, token) {
  return actualizarApi(`/empleados/${id}`, datos, token);
}

// Activa o desactiva un empleado.
export function cambiarEstadoEmpleado(id, activo, token) {
  return modificarApi(`/empleados/${id}/estado`, { activo }, token);
}

// Consulta la agenda del empleado para una fecha específica.
export function obtenerAgendaEmpleado(id, fecha) {
  return consultarApi(`/empleados/${id}/agenda?fecha=${encodeURIComponent(fecha)}`);
}

// Consulta la agenda diaria con todas las citas y restricciones generales.
export function obtenerAgendaDiaria(fecha) {
  return consultarApi(`/citas/agenda-diaria?fecha=${encodeURIComponent(fecha)}`);
}

// Consulta citas y restricciones aplicables a la disponibilidad de un empleado.
export function obtenerAgendaDisponibilidadEmpleado(id, fecha) {
  return consultarApi(`/citas/agenda-empleado/${id}?fecha=${encodeURIComponent(fecha)}`);
}

// Obtiene los horarios de atención.
export function obtenerHorarios() {
  return consultarApi("/horarios-atencion");
}

// Obtiene el detalle de un horario mediante su identificador.
export function obtenerHorarioPorId(id) {
  return consultarApi(`/horarios-atencion/${id}`);
}

// Obtiene las restricciones de horario.
export function obtenerRestricciones() {
  return consultarApi("/restricciones-horario");
}

// Obtiene el detalle de una restricción mediante su identificador.
export function obtenerRestriccionPorId(id) {
  return consultarApi(`/restricciones-horario/${id}`);
}

// Obtiene los roles definidos por el API.
export function obtenerRoles() {
  return consultarApi("/roles");
}

// Obtiene las especialidades definidas por el API.
export function obtenerEspecialidades() {
  return consultarApi("/especialidades");
}

// Obtiene los estados permitidos para las citas.
export function obtenerEstadosCita() {
  return consultarApi("/estados-cita");
}

// Obtiene las citas registradas para mostrarlas en el listado.
export function obtenerCitas() {
  return consultarApi("/citas");
}

// Obtiene únicamente las citas del cliente seleccionado.
export function obtenerCitasPorCliente(clienteId) {
  return consultarApi(`/citas/cliente/${clienteId}`);
}

// Obtiene únicamente las citas asignadas al empleado seleccionado.
export function obtenerCitasPorEmpleado(empleadoId) {
  return consultarApi(`/citas/empleado/${empleadoId}`);
}

// Registra una cita con los costos y la duración calculados en el frontend.
export function crearCita(datos) {
  return enviarApi("/citas", datos);
}

// Obtiene el detalle de una cita mediante su identificador.
export function obtenerCitaPorId(id) {
  return consultarApi(`/citas/${id}`);
}

// Cancela una cita con el motivo indicado.
export function cancelarCita(id, motivoCancelacion, token) {
  return modificarApi(`/citas/${id}/cancelar`, { motivoCancelacion }, token);
}

// Cambia el estado de una cita al valor seleccionado.
export function cambiarEstadoCita(id, estadoCitaId, token) {
  return modificarApi(`/citas/${id}/estado`, { estadoCitaId: Number(estadoCitaId) }, token);
}

// Consulta si el intervalo solicitado está disponible antes de crear o actualizar una cita.
export function consultarDisponibilidadCita(datos) {
  return enviarApi("/citas/disponibilidad", datos);
}

// Actualiza los datos editables de una cita.
export function actualizarCita(id, datos, token) {
  return actualizarApi(`/citas/${id}`, datos, token);
}
