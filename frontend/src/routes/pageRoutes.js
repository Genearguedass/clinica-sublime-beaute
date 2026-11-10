// Secciones que aparecen dentro del menú Módulos.
export const modulePages = [
  "registro",
  "perfil",
  "servicios",
  "adicionales",
  "empleados",
  "horarios",
  "restricciones",
  "citas",
];

const availablePages = new Set(["home", "login", ...modulePages]);

// Lee el nombre de la página desde la dirección y usa Inicio si no existe.
export function getPageFromHash(hash) {
  const page = hash.replace(/^#/, "");
  return availablePages.has(page) ? page : "home";
}
