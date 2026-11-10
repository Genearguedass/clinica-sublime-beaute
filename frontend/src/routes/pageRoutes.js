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

export function getPageFromHash(hash) {
  const page = hash.replace(/^#/, "");
  return availablePages.has(page) ? page : "home";
}
