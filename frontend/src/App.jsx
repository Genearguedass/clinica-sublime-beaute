import { useEffect, useState } from "react";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegistrationPage from "./pages/RegistrationPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import AddOnsPage from "./pages/AddOnsPage.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import { getPageFromHash, modulePages } from "./routes/pageRoutes.js";

// Devuelve la pantalla que corresponde a la opción seleccionada.
function renderPage(page) {
  switch (page) {
    case "login":
      return <LoginPage />;
    case "registro":
      return <RegistrationPage />;
    case "perfil":
      return <ProfilePage />;
    case "servicios":
      return <ServicesPage />;
    case "adicionales":
      return <AddOnsPage />;
    case "home":
      return <HomePage />;
    default:
      return <PlaceholderPage page={page} />;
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
