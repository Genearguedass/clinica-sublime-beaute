// Muestra mensajes de carga, error, éxito o ausencia de datos.

const estilosPorTipo = {
  informacion: "services-message",
  error: "services-message services-error",
  vacio: "services-message",
  exito: "register-feedback",
};

const rolesPorTipo = {
  informacion: "status",
  error: "alert",
  vacio: undefined,
  exito: "status",
};

export function MensajeEstado({ tipo = "informacion", className = "", children }) {
  const estilo = estilosPorTipo[tipo] || estilosPorTipo.informacion;
  const role = rolesPorTipo[tipo] ?? (tipo === "vacio" ? undefined : "status");

  return (
    <div className={`${estilo} ${className}`.trim()} role={role}>
      {children}
    </div>
  );
}
