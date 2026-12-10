// Agrupa las solicitudes del frontend para catálogos, agendas y citas.

import { actualizarApi, consultarApi, enviarApi, modificarApi } from "./api.js";

// GET /servicios: recibe la lista de servicios registrados.
export function obtenerServicios() {
  return consultarApi("/servicios");
}

// GET /servicios/:id: recibe un servicio y los datos asociados.
export function obtenerServicioPorId(id) {
  return consultarApi(`/servicios/${id}`);
}

// POST /servicios: envía los datos del servicio y el nombre de su imagen.
export function crearServicio(datos) {
  return enviarApi("/servicios", datos);
}

// PUT /servicios/:id: envía los campos editables del servicio.
export function actualizarServicio(id, datos, token) {
  return actualizarApi(`/servicios/${id}`, datos, token);
}

// PATCH /servicios/:id/estado: envía { activo } y recibe el estado actualizado.
export function cambiarEstadoServicio(id, activo, token) {
  return modificarApi(`/servicios/${id}/estado`, { activo }, token);
}

// GET /servicios-adicionales: recibe la lista de adicionales registrados.
export function obtenerServiciosAdicionales() {
  return consultarApi("/servicios-adicionales");
}

// GET /servicios-adicionales/:id: recibe los datos de un adicional.
export function obtenerServicioAdicionalPorId(id) {
  return consultarApi(`/servicios-adicionales/${id}`);
}

// POST /servicios-adicionales: envía nombre, descripción y precio.
export function crearServicioAdicional(datos) {
  return enviarApi("/servicios-adicionales", datos);
}

// PUT /servicios-adicionales/:id: envía los campos editables del adicional.
export function actualizarServicioAdicional(id, datos, token) {
  return actualizarApi(`/servicios-adicionales/${id}`, datos, token);
}

// PATCH /servicios-adicionales/:id/estado: envía { activo }.
export function cambiarEstadoServicioAdicional(id, activo, token) {
  return modificarApi(`/servicios-adicionales/${id}/estado`, { activo }, token);
}

// GET /empleados: recibe perfiles de empleados y sus asignaciones.
export function obtenerEmpleados() {
  return consultarApi("/empleados");
}

// GET /usuarios?rol=...: recibe cuentas del rol indicado, como Cliente o Empleado.
export function obtenerUsuariosPorRol(rol) {
  return consultarApi(`/usuarios?rol=${encodeURIComponent(rol)}`);
}

// GET /empleados/:id: recibe el perfil y los datos asociados al empleado.
export function obtenerEmpleadoPorId(id) {
  return consultarApi(`/empleados/${id}`);
}

// POST /empleados: envía la cuenta, especialidad, datos del perfil y servicios asignados.
export function crearEmpleado(datos) {
  return enviarApi("/empleados", datos);
}

// PUT /empleados/:id: envía los cambios y la lista de servicios asignados.
export function actualizarEmpleado(id, datos, token) {
  return actualizarApi(`/empleados/${id}`, datos, token);
}

// PATCH /empleados/:id/estado: envía { activo } y recibe el estado actualizado.
export function cambiarEstadoEmpleado(id, activo, token) {
  return modificarApi(`/empleados/${id}/estado`, { activo }, token);
}

// GET /empleados/:id/agenda?fecha=...: recibe la agenda de ese empleado y día.
export function obtenerAgendaEmpleado(id, fecha) {
  return consultarApi(`/empleados/${id}/agenda?fecha=${encodeURIComponent(fecha)}`);
}

// GET /citas/agenda-diaria?fecha=...: recibe citas, empleados y bloqueos generales.
export function obtenerAgendaDiaria(fecha) {
  return consultarApi(`/citas/agenda-diaria?fecha=${encodeURIComponent(fecha)}`);
}

// GET /citas/agenda-empleado/:id?fecha=...: recibe citas y restricciones del empleado.
export function obtenerAgendaDisponibilidadEmpleado(id, fecha) {
  return consultarApi(`/citas/agenda-empleado/${id}?fecha=${encodeURIComponent(fecha)}`);
}

// GET /horarios-atencion: recibe los rangos de atención registrados.
export function obtenerHorarios() {
  return consultarApi("/horarios-atencion");
}

// GET /horarios-atencion/:id: recibe el horario y el día al que pertenece.
export function obtenerHorarioPorId(id) {
  return consultarApi(`/horarios-atencion/${id}`);
}

// GET /restricciones-horario: recibe las restricciones registradas.
export function obtenerRestricciones() {
  return consultarApi("/restricciones-horario");
}

// GET /restricciones-horario/:id: recibe una restricción y sus relaciones.
export function obtenerRestriccionPorId(id) {
  return consultarApi(`/restricciones-horario/${id}`);
}

// GET /roles: recibe los roles disponibles en el API.
export function obtenerRoles() {
  return consultarApi("/roles");
}

// GET /especialidades: recibe las especialidades registradas.
export function obtenerEspecialidades() {
  return consultarApi("/especialidades");
}

// GET /estados-cita: recibe los estados que puede usar una cita.
export function obtenerEstadosCita() {
  return consultarApi("/estados-cita");
}

// GET /citas: recibe la lista permitida para la sesión actual.
export function obtenerCitas() {
  return consultarApi("/citas");
}

// GET /citas/cliente/:id: recibe solo las citas del cliente indicado.
export function obtenerCitasPorCliente(clienteId) {
  return consultarApi(`/citas/cliente/${clienteId}`);
}

// GET /citas/empleado/:id: recibe solo las citas del empleado indicado.
export function obtenerCitasPorEmpleado(empleadoId) {
  return consultarApi(`/citas/empleado/${empleadoId}`);
}

// POST /citas: envía cliente, servicio, empleado, horario, adicionales y totales calculados.
export function crearCita(datos) {
  return enviarApi("/citas", datos);
}

// GET /citas/:id: recibe una cita con los datos necesarios para el detalle.
export function obtenerCitaPorId(id) {
  return consultarApi(`/citas/${id}`);
}

// PATCH /citas/:id/cancelar: envía { motivoCancelacion }.
export function cancelarCita(id, motivoCancelacion, token) {
  return modificarApi(`/citas/${id}/cancelar`, { motivoCancelacion }, token);
}

// PATCH /citas/:id/estado: envía { estadoCitaId }.
export function cambiarEstadoCita(id, estadoCitaId, token) {
  return modificarApi(`/citas/${id}/estado`, { estadoCitaId: Number(estadoCitaId) }, token);
}

// POST /citas/disponibilidad: envía empleado, servicio, fecha e intervalo;
// recibe disponible y un motivo cuando el espacio no puede reservarse.
export function consultarDisponibilidadCita(datos) {
  return enviarApi("/citas/disponibilidad", datos);
}

// PUT /citas/:id: envía los campos actualizados de la cita.
export function actualizarCita(id, datos, token) {
  return actualizarApi(`/citas/${id}`, datos, token);
}
