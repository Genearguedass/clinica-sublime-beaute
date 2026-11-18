import { useEffect, useState } from "react";
import PaginaInicio from "./pages/PaginaInicio.jsx";
import PaginaInicioSesion from "./pages/PaginaInicioSesion.jsx";
import PaginaRegistro from "./pages/PaginaRegistro.jsx";
import PaginaPerfil from "./pages/PaginaPerfil.jsx";
import PaginaServicios from "./pages/PaginaServicios.jsx";
import PaginaServiciosAdicionales from "./pages/PaginaServiciosAdicionales.jsx";
import PaginaEmpleados from "./pages/PaginaEmpleados.jsx";
import PaginaHorarios from "./pages/PaginaHorarios.jsx";
import PaginaRestricciones from "./pages/PaginaRestricciones.jsx";
import PaginaProvisional from "./pages/PaginaProvisional.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import { getPageFromHash, modulePages } from "./routes/pageRoutes.js";

// Devuelve la pantalla que corresponde a la opción seleccionada.
function renderPage(page) {
  switch (page) {
    case "login":
      return <PaginaInicioSesion />;
    case "registro":
      return <PaginaRegistro />;
    case "perfil":
      return <PaginaPerfil />;
    case "servicios":
      return <PaginaServicios />;
    case "adicionales":
      return <PaginaServiciosAdicionales />;
    case "empleados":
      return <PaginaEmpleados />;
    case "horarios":
      return <PaginaHorarios />;
    case "restricciones":
      return <PaginaRestricciones />;
    case "home":
      return <PaginaInicio />;
    default:
      return <PaginaProvisional page={page} />;
  }
}

function App() {
  // Guarda la pantalla actual usando la sección de la dirección web.
  const [currentPage, setCurrentPage] = useState(() =>
    getPageFromHash(window.location.hash)
  );

  useEffect(() => {
    // Actualiza la pantalla cuando se elige otra opción del menú.
    const updatePage = () => setCurrentPage(getPageFromHash(window.location.hash));
    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <MainLayout currentPage={currentPage} modulePages={modulePages}>
      {renderPage(currentPage)}
    </MainLayout>
  );
}

export default App;
