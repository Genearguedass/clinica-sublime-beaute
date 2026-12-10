// Organiza el contenido común: navegación, página y pie de página.

import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

function MainLayout({ modulePages, children }) {
  const { pathname } = useLocation();
  const currentPage = pathname === "/" ? "home" : pathname.split("/")[1];

  // Aplica estilos distintos al contenido de Inicio y de Iniciar sesión.
  const mainClasses = [
    "main-content",
    currentPage === "login" ? "login-main-content" : "",
    currentPage === "home" ? "home-main-content" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className="app-shell flex min-h-screen flex-col">
      <Navbar modulePages={modulePages} />
      {/* Aquí se muestra el contenido de la página seleccionada. */}
      <main className={`${mainClasses} flex-1`}>{children}</main>
      <Footer />
    </div>
  );
}

export default MainLayout;
