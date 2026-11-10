import { useEffect, useState } from "react";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegistrationPage from "./pages/RegistrationPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import { getPageFromHash, modulePages } from "./routes/pageRoutes.js";

function App() {
  const [currentPage, setCurrentPage] = useState(() =>
    getPageFromHash(window.location.hash)
  );

  useEffect(() => {
    const updatePage = () => setCurrentPage(getPageFromHash(window.location.hash));
    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  const page = currentPage === "login"
    ? <LoginPage />
    : currentPage === "registro"
      ? <RegistrationPage />
      : currentPage === "perfil"
        ? <ProfilePage />
        : currentPage === "servicios"
          ? <ServicesPage />
          : currentPage === "home"
            ? <HomePage />
            : <PlaceholderPage page={currentPage} />;

  return (
    <MainLayout currentPage={currentPage} modulePages={modulePages}>
      {page}
    </MainLayout>
  );
}

export default App;
