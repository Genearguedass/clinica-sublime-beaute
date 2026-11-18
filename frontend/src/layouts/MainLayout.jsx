import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

function MainLayout({ currentPage, modulePages, children }) {
  // Aplica estilos distintos al contenido de Inicio y de Iniciar sesión.
  const mainClasses = [
    "main-content",
    currentPage === "login" ? "login-main-content" : "",
    currentPage === "home" ? "home-main-content" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className="app-shell flex min-h-screen flex-col">
      <Navbar currentPage={currentPage} modulePages={modulePages} />
      {/* Aquí se muestra el contenido de la página seleccionada. */}
      <main className={`${mainClasses} flex-1`}>{children}</main>
      <Footer />
    </div>
  );
}

export default MainLayout;
