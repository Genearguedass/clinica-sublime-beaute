import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

// Ejecutar desde api/ para reutilizar sus dependencias y variables de entorno.
const apiRoot = process.cwd();
if (!existsSync(resolve(apiRoot, "prisma/schema.prisma"))) {
  throw new Error("Ejecuta este script desde la carpeta api.");
}

const requireApi = createRequire(resolve(apiRoot, "package.json"));
requireApi("dotenv").config({ path: resolve(apiRoot, ".env") });
const bcrypt = requireApi("bcryptjs");

const [{ prisma }, { fechaParaDateColumn, horaParaTimeColumn }] = await Promise.all([
  import("../api/src/config/prisma"),
  import("../api/src/utils/timezone"),
]);

const serviciosBase = [
  { nombre: "Limpieza facial profunda", especialidad: "Estética Facial", precio: 45000, duracion: 60, descripcion: "Limpieza facial profesional para renovar y cuidar la piel." },
  { nombre: "Radiofrecuencia facial", especialidad: "Estética Facial", precio: 52000, duracion: 60, descripcion: "Tratamiento facial de radiofrecuencia para el cuidado de la piel." },
  { nombre: "Depilación láser", especialidad: "Estética Facial", precio: 38000, duracion: 45, descripcion: "Sesión de depilación láser con valoración profesional." },
  { nombre: "Masaje relajante", especialidad: "Estética Corporal", precio: 35000, duracion: 60, descripcion: "Masaje corporal para relajación y bienestar personal." },
  { nombre: "Drenaje linfático", especialidad: "Estética Corporal", precio: 42000, duracion: 60, descripcion: "Tratamiento corporal de drenaje linfático realizado por personal capacitado." },
  { nombre: "Exfoliación corporal", especialidad: "Estética Corporal", precio: 30000, duracion: 45, descripcion: "Exfoliación corporal para el cuidado y renovación de la piel." },
  { nombre: "Hidratación facial avanzada", especialidad: "Medicina Estética", precio: 48000, duracion: 60, descripcion: "Protocolo de hidratación facial con valoración profesional." },
  { nombre: "Peeling estético", especialidad: "Medicina Estética", precio: 55000, duracion: 60, descripcion: "Tratamiento estético facial con evaluación previa." },
  { nombre: "Bioestimulación cutánea", especialidad: "Medicina Estética", precio: 65000, duracion: 75, descripcion: "Tratamiento de bioestimulación con atención profesional." },
];

type AdicionalBase = [nombre: string, descripcion: string, precio: number];

const adicionalesBase: AdicionalBase[] = [
  ["Mascarilla hidratante", "Mascarilla complementaria para hidratación de la piel.", 8000],
  ["Terapia LED", "Sesión complementaria de terapia LED.", 10000],
  ["Masaje facial", "Masaje facial relajante como complemento del tratamiento.", 7000],
  ["Exfoliación facial", "Exfoliación facial complementaria.", 9000],
  ["Ampolla vitamínica", "Aplicación de ampolla cosmética complementaria.", 12000],
  ["Compresa relajante", "Compresa tibia para complementar la sesión.", 5000],
  ["Tratamiento de manos", "Cuidado hidratante para manos.", 8500],
  ["Protección solar", "Aplicación de protección solar al finalizar el tratamiento.", 4000],
];

const empleadosBase = [
  { nombre: "Ana", primerApellido: "Vargas", segundoApellido: "Mora", correo: "ana.vargas@sublimebeaute.test", telefono: "88880001", codigo: "SB-DEMO-01", especialidad: "Estética Facial", servicios: serviciosBase.slice(0, 3) },
  { nombre: "Valeria", primerApellido: "Rojas", segundoApellido: "Solís", correo: "valeria.rojas@sublimebeaute.test", telefono: "88880002", codigo: "SB-DEMO-02", especialidad: "Estética Corporal", servicios: serviciosBase.slice(3, 6) },
  { nombre: "Camila", primerApellido: "Jiménez", segundoApellido: "León", correo: "camila.jimenez@sublimebeaute.test", telefono: "88880003", codigo: "SB-DEMO-03", especialidad: "Medicina Estética", servicios: serviciosBase.slice(6, 9) },
];

// Cuenta sin perfil para que el Administrador pueda probar la creación desde la interfaz.
const cuentaEmpleadoDisponibleBase = {
  nombre: "Sofía",
  primerApellido: "Mora",
  segundoApellido: "Rojas",
  correo: "sofia.mora@sublimebeaute.test",
  telefono: "88880004",
};

const clientesBase = [
  { nombre: "Mariana", primerApellido: "Méndez", segundoApellido: "Castro", correo: "mariana.mendez@sublimebeaute.test", telefono: "88881001" },
  { nombre: "Isabella", primerApellido: "Vega", segundoApellido: "Núñez", correo: "isabella.vega@sublimebeaute.test", telefono: "88881002" },
];

function fechaRelativa(dias: number) {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Costa_Rica",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const valor = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value || "";
  const fecha = new Date(Date.UTC(Number(valor("year")), Number(valor("month")) - 1, Number(valor("day"))));
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

async function buscarOcrearEspecialidad(nombre: string, descripcion: string) {
  const existente = await prisma.especialidad.findUnique({ where: { nombre } });
  return existente || prisma.especialidad.create({ data: { nombre, descripcion, activo: true } });
}

async function buscarOcrearUsuario(datos: {
  nombre: string;
  primerApellido: string;
  segundoApellido: string;
  correo: string;
  telefono: string;
}, rolId: number, passwordHash: string) {
  const existente = await prisma.usuario.findUnique({ where: { correo: datos.correo } });
  if (existente) {
    if (existente.rolId !== rolId) throw new Error(`El correo ${datos.correo} ya está asociado a otro rol.`);
    return existente;
  }
  return prisma.usuario.create({
    data: {
      nombre: datos.nombre,
      primerApellido: datos.primerApellido,
      segundoApellido: datos.segundoApellido || null,
      correo: datos.correo,
      telefono: datos.telefono || null,
      passwordHash,
      rolId,
      activo: true,
    },
  });
}

async function buscarOcrearServicio(datos: (typeof serviciosBase)[number], especialidadId: number) {
  const existente = await prisma.servicio.findUnique({ where: { nombre: datos.nombre } });
  if (existente) {
    if (existente.especialidadId !== especialidadId) {
      throw new Error(`El servicio "${datos.nombre}" ya existe con otra especialidad.`);
    }
    if (!existente.activo) throw new Error(`Activa el servicio "${datos.nombre}" antes de cargar citas de demostración.`);
    return existente;
  }
  return prisma.servicio.create({
    data: {
      nombre: datos.nombre,
      descripcion: datos.descripcion,
      precioBase: datos.precio,
      duracionMinutos: datos.duracion,
      imagen: null,
      activo: true,
      especialidadId,
    },
  });
}

async function buscarOcrearAdicional([nombre, descripcion, precio]: AdicionalBase) {
  const existente = await prisma.servicioAdicional.findUnique({ where: { nombre } });
  if (existente && !existente.activo) throw new Error(`Activa el adicional "${nombre}" antes de cargar citas de demostración.`);
  return existente || prisma.servicioAdicional.create({
    data: { nombre, descripcion, precio, activo: true },
  });
}

async function buscarOcrearEmpleado(datos: (typeof empleadosBase)[number], rolEmpleadoId: number, especialidadId: number, passwordHash: string, servicios: Map<string, { id: number }>) {
  const usuario = await buscarOcrearUsuario(datos, rolEmpleadoId, passwordHash);
  const serviciosAsignados = datos.servicios.map((servicio) => {
    const existente = servicios.get(servicio.nombre);
    if (!existente) throw new Error(`No se encontró el servicio ${servicio.nombre}.`);
    return { id: existente.id };
  });
  const empleadoPorUsuario = await prisma.empleado.findUnique({ where: { usuarioId: usuario.id } });
  if (empleadoPorUsuario && empleadoPorUsuario.codigoEmpleado !== datos.codigo) {
    throw new Error(`El usuario ${datos.correo} ya está asociado a otro empleado.`);
  }
  const empleadoPorCodigo = await prisma.empleado.findUnique({ where: { codigoEmpleado: datos.codigo } });
  if (empleadoPorCodigo && empleadoPorCodigo.usuarioId !== usuario.id) {
    throw new Error(`El código ${datos.codigo} ya pertenece a otro usuario.`);
  }
  if (empleadoPorUsuario) {
    return prisma.empleado.update({
      where: { id: empleadoPorUsuario.id },
      data: { especialidadId, activo: true, servicios: { set: serviciosAsignados } },
    });
  }
  return prisma.empleado.create({
    data: {
      usuarioId: usuario.id,
      especialidadId,
      codigoEmpleado: datos.codigo,
      descripcion: `Profesional de demostración · ${datos.especialidad}`,
      activo: true,
      servicios: { connect: serviciosAsignados },
    },
  });
}

async function guardarRestriccion(datos: {
  marca: string;
  tipoRestriccionId: number;
  empleadoId: number | null;
  fecha: string;
  horaInicio: string | null;
  horaFin: string | null;
  todoElDia: boolean;
  motivo: string;
}) {
  const data = {
    tipoRestriccionId: datos.tipoRestriccionId,
    empleadoId: datos.empleadoId,
    fecha: fechaParaDateColumn(datos.fecha),
    horaInicio: datos.horaInicio ? horaParaTimeColumn(datos.horaInicio) : null,
    horaFin: datos.horaFin ? horaParaTimeColumn(datos.horaFin) : null,
    todoElDia: datos.todoElDia,
    motivo: `${datos.marca} ${datos.motivo}`,
    activo: true,
  };
  const existente = await prisma.restriccionHorario.findFirst({ where: { motivo: data.motivo } });
  if (existente) return prisma.restriccionHorario.update({ where: { id: existente.id }, data });
  return prisma.restriccionHorario.create({ data });
}

function horaFin(horaInicio: string, duracion: number) {
  const [horas, minutos] = horaInicio.split(":").map(Number);
  const total = horas * 60 + minutos + duracion;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

async function guardarCita(datos: {
  marca: string;
  empleadoId: number;
  clienteId: number;
  servicio: (typeof serviciosBase)[number] & { id: number };
  estadoCitaId: number;
  creadoPorUsuarioId: number;
  fecha: string;
  horaInicio: string;
  adicionales: Array<{ id: number; precio: unknown }>;
}) {
  const costoAdicionales = datos.adicionales.reduce((total, adicional) => total + Number(adicional.precio), 0);
  const data = {
    empleadoId: datos.empleadoId,
    clienteId: datos.clienteId,
    servicioId: datos.servicio.id,
    estadoCitaId: datos.estadoCitaId,
    creadoPorUsuarioId: datos.creadoPorUsuarioId,
    fecha: fechaParaDateColumn(datos.fecha),
    horaInicio: horaParaTimeColumn(datos.horaInicio),
    horaFin: horaParaTimeColumn(horaFin(datos.horaInicio, datos.servicio.duracion)),
    duracionMinutos: datos.servicio.duracion,
    precioServicio: datos.servicio.precio,
    costoAdicionales,
    costoTotal: datos.servicio.precio + costoAdicionales,
    observaciones: `${datos.marca} Cita de demostración`,
    motivoCancelacion: datos.estadoCitaId === (estados.cancelada?.id ?? -1) ? "Registro de demostración." : null,
    adicionales: { set: datos.adicionales.map((adicional) => ({ id: adicional.id })) },
  };
  const existente = await prisma.cita.findFirst({ where: { observaciones: data.observaciones } });
  if (existente) return prisma.cita.update({ where: { id: existente.id }, data });
  return prisma.cita.create({
    data: { ...data, adicionales: { connect: datos.adicionales.map((adicional) => ({ id: adicional.id })) } },
  });
}

const estados = { pendiente: null as { id: number } | null, confirmada: null as { id: number } | null, finalizada: null as { id: number } | null, cancelada: null as { id: number } | null };

async function main() {
  const password = process.env.DEMO_PASSWORD || "SublimeDemo123";
  const passwordHash = await bcrypt.hash(password, 10);
  const rolAdministrador = await prisma.rol.findUnique({ where: { nombre: "Administrador" } });
  const rolEmpleado = await prisma.rol.findUnique({ where: { nombre: "Empleado" } });
  const rolCliente = await prisma.rol.findUnique({ where: { nombre: "Cliente" } });
  if (!rolAdministrador || !rolEmpleado || !rolCliente) throw new Error("Primero ejecuta la inicialización oficial del API.");

  const estadoPendiente = await prisma.estadoCita.findUnique({ where: { nombre: "Pendiente" } });
  const estadoConfirmada = await prisma.estadoCita.findUnique({ where: { nombre: "Confirmada" } });
  const estadoFinalizada = await prisma.estadoCita.findUnique({ where: { nombre: "Finalizada" } });
  const estadoCancelada = await prisma.estadoCita.findUnique({ where: { nombre: "Cancelada" } });
  if (!estadoPendiente || !estadoConfirmada || !estadoFinalizada || !estadoCancelada) {
    throw new Error("No se encontraron los estados de cita iniciales del API.");
  }
  estados.pendiente = estadoPendiente;
  estados.confirmada = estadoConfirmada;
  estados.finalizada = estadoFinalizada;
  estados.cancelada = estadoCancelada;

  const rolAdminUsuario = await prisma.usuario.findUnique({ where: { correo: "admin@citas.com" } });
  if (!rolAdminUsuario) throw new Error("No se encontró el administrador inicial admin@citas.com.");

  const especialidades = new Map<string, { id: number }>();
  for (const [nombre, descripcion] of [
    ["Estética Facial", "Tratamientos estéticos faciales."],
    ["Estética Corporal", "Tratamientos estéticos corporales."],
    ["Medicina Estética", "Procedimientos de medicina estética."],
  ]) {
    especialidades.set(nombre, await buscarOcrearEspecialidad(nombre, descripcion));
  }

  const servicios = new Map<string, { id: number }>();
  for (const servicio of serviciosBase) {
    const especialidad = especialidades.get(servicio.especialidad);
    if (!especialidad) throw new Error(`No se encontró la especialidad ${servicio.especialidad}.`);
    servicios.set(servicio.nombre, await buscarOcrearServicio(servicio, especialidad.id));
  }

  const adicionales: Array<{ id: number; precio: unknown }> = [];
  for (const adicional of adicionalesBase) adicionales.push(await buscarOcrearAdicional(adicional));

  const empleados = [];
  for (const datos of empleadosBase) {
    const especialidad = especialidades.get(datos.especialidad);
    if (!especialidad) throw new Error(`No se encontró la especialidad ${datos.especialidad}.`);
    empleados.push(await buscarOcrearEmpleado(datos, rolEmpleado.id, especialidad.id, passwordHash, servicios));
  }

  // Esta cuenta queda disponible hasta que se asocie a un perfil desde el formulario.
  const cuentaEmpleadoDisponible = await buscarOcrearUsuario(
    cuentaEmpleadoDisponibleBase,
    rolEmpleado.id,
    passwordHash
  );
  const perfilCuentaDisponible = await prisma.empleado.findUnique({
    where: { usuarioId: cuentaEmpleadoDisponible.id },
    select: { id: true },
  });

  const clientes = [];
  for (const datos of clientesBase) clientes.push(await buscarOcrearUsuario(datos, rolCliente.id, passwordHash));

  const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  for (const nombre of dias) {
    const dia = await prisma.diaSemana.findUnique({ where: { nombre } });
    if (!dia) throw new Error(`No se encontró el día ${nombre}; ejecuta la inicialización oficial del API.`);
    const horarioActivo = await prisma.horarioAtencion.findFirst({ where: { diaSemanaId: dia.id, activo: true } });
    if (!horarioActivo) {
      await prisma.horarioAtencion.create({
        data: { diaSemanaId: dia.id, horaInicio: horaParaTimeColumn("08:00"), horaFin: horaParaTimeColumn("18:00"), activo: true },
      });
    }
  }

  const tiposRestriccion = new Map<string, { id: number }>();
  for (const nombre of ["General del establecimiento", "Específica de empleado", "Parcial por horas", "Día completo"]) {
    const tipo = await prisma.tipoRestriccionHorario.findUnique({ where: { nombre } });
    if (!tipo) throw new Error(`No se encontró el tipo de restricción ${nombre}.`);
    tiposRestriccion.set(nombre, tipo);
  }

  const marcaRestriccion = "[SB-DEMO]";
  const restricciones = [
    { tipo: "Día completo", empleadoId: null, fecha: fechaRelativa(30), horaInicio: null, horaFin: null, todoElDia: true, motivo: "Cierre general de demostración." },
    { tipo: "General del establecimiento", empleadoId: null, fecha: fechaRelativa(31), horaInicio: "12:00", horaFin: "14:00", todoElDia: false, motivo: "Mantenimiento general de demostración." },
    { tipo: "Específica de empleado", empleadoId: empleados[0].id, fecha: fechaRelativa(32), horaInicio: "10:00", horaFin: "12:00", todoElDia: false, motivo: "Capacitación de demostración." },
    { tipo: "Específica de empleado", empleadoId: empleados[1].id, fecha: fechaRelativa(33), horaInicio: "13:00", horaFin: "15:00", todoElDia: false, motivo: "Bloqueo individual de demostración." },
    { tipo: "Parcial por horas", empleadoId: empleados[2].id, fecha: fechaRelativa(34), horaInicio: "14:00", horaFin: "16:00", todoElDia: false, motivo: "Atención interna de demostración." },
    { tipo: "General del establecimiento", empleadoId: null, fecha: fechaRelativa(35), horaInicio: null, horaFin: null, todoElDia: true, motivo: "Cierre por actividad institucional de demostración." },
    { tipo: "Específica de empleado", empleadoId: empleados[2].id, fecha: fechaRelativa(36), horaInicio: "09:00", horaFin: "11:00", todoElDia: false, motivo: "Reunión de equipo de demostración." },
    { tipo: "Parcial por horas", empleadoId: null, fecha: fechaRelativa(37), horaInicio: "15:00", horaFin: "17:00", todoElDia: false, motivo: "Cierre parcial general de demostración." },
  ];
  for (const restriccion of restricciones) {
    await guardarRestriccion({
      ...restriccion,
      tipoRestriccionId: tiposRestriccion.get(restriccion.tipo)!.id,
      marca: marcaRestriccion,
    });
  }

  const serviciosPorEmpleado = empleadosBase.map((empleado) => empleado.servicios.map((servicio) => ({
    ...servicio,
    id: servicios.get(servicio.nombre)!.id,
  })));
  const registrosCita = [
    { clave: "P01", estado: estados.pendiente, empleado: 0, cliente: 0, servicio: 0, dias: 2, hora: "09:00", adicionales: [0] },
    { clave: "P02", estado: estados.pendiente, empleado: 1, cliente: 1, servicio: 0, dias: 3, hora: "10:00", adicionales: [] },
    { clave: "P03", estado: estados.pendiente, empleado: 2, cliente: 0, servicio: 0, dias: 4, hora: "11:00", adicionales: [1] },
    { clave: "P04", estado: estados.pendiente, empleado: 0, cliente: 1, servicio: 2, dias: 5, hora: "12:00", adicionales: [] },
    { clave: "C01", estado: estados.confirmada, empleado: 1, cliente: 0, servicio: 2, dias: 2, hora: "13:00", adicionales: [2] },
    { clave: "C02", estado: estados.confirmada, empleado: 2, cliente: 1, servicio: 1, dias: 3, hora: "14:00", adicionales: [] },
    { clave: "C03", estado: estados.confirmada, empleado: 0, cliente: 0, servicio: 1, dias: 4, hora: "09:00", adicionales: [3] },
    { clave: "C04", estado: estados.confirmada, empleado: 1, cliente: 1, servicio: 1, dias: 5, hora: "15:00", adicionales: [] },
    { clave: "F01", estado: estados.finalizada, empleado: 0, cliente: 0, servicio: 0, dias: -1, hora: "09:00", adicionales: [] },
    { clave: "F02", estado: estados.finalizada, empleado: 1, cliente: 1, servicio: 0, dias: -2, hora: "11:00", adicionales: [4] },
    { clave: "F03", estado: estados.finalizada, empleado: 2, cliente: 0, servicio: 2, dias: -3, hora: "13:00", adicionales: [] },
    { clave: "X01", estado: estados.cancelada, empleado: 0, cliente: 1, servicio: 1, dias: -4, hora: "15:00", adicionales: [] },
    { clave: "X02", estado: estados.cancelada, empleado: 2, cliente: 0, servicio: 0, dias: -5, hora: "10:00", adicionales: [5] },
  ];
  for (const registro of registrosCita) {
    const servicio = serviciosPorEmpleado[registro.empleado][registro.servicio];
    const seleccionados = registro.adicionales.map((indice) => adicionales[indice]);
    await guardarCita({
      marca: `[SB-DEMO-${registro.clave}]`,
      empleadoId: empleados[registro.empleado].id,
      clienteId: clientes[registro.cliente].id,
      servicio,
      estadoCitaId: registro.estado!.id,
      creadoPorUsuarioId: rolAdminUsuario.id,
      fecha: fechaRelativa(registro.dias),
      horaInicio: registro.hora,
      adicionales: seleccionados,
    });
  }

  console.log("Datos de demostración de Sublime Beauté listos.");
  console.log("Se prepararon 3 empleados, 2 clientes, 9 servicios, 8 adicionales, horarios de los 7 días, 8 restricciones y 13 citas (4 pendientes, 4 confirmadas, 3 finalizadas y 2 canceladas).");
  console.log(perfilCuentaDisponible
    ? `La cuenta ${cuentaEmpleadoDisponible.correo} ya está asociada a un perfil de empleado.`
    : `Cuenta de empleado disponible para crear desde la interfaz: ${cuentaEmpleadoDisponible.correo}`);
  console.log(`Contraseña de las cuentas de demostración: ${password}`);
}

main()
  .catch((error) => {
    console.error("No se pudieron preparar los datos de demostración:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
