// Asocia imágenes locales con las cuentas demo de empleados.

import fotoAna from "../assets/empleada-ana.png";
import fotoValeria from "../assets/empleada-valeria.png";
import fotoCamila from "../assets/empleada-camila.png";

const fotosPorCorreo = {
  "ana.vargas@sublimebeaute.test": fotoAna,
  "valeria.rojas@sublimebeaute.test": fotoValeria,
  "camila.jimenez@sublimebeaute.test": fotoCamila,
};

// Asocia fotos locales con las cuentas demo sin modificar el API.
export function obtenerImagenEmpleado(empleado) {
  const correo = empleado?.usuario?.correo?.trim().toLocaleLowerCase("es");
  return correo ? fotosPorCorreo[correo] || null : null;
}
