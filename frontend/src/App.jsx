import { useEffect, useState } from "react";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegistrationPage from "./pages/RegistrationPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

const modulePages = [
  "registro",
  "perfil",
  "servicios",
  "adicionales",
  "empleados",
  "horarios",
  "restricciones",
  "citas",
];

function App() {
  const getPage = () => {
    const page = window.location.hash.slice(1);
    return ["home", "login", ...modulePages].includes(page)
      ? page
      : "home";
  };
  const [currentPage, setCurrentPage] = useState(getPage);

  useEffect(() => {
    const updatePage = () => setCurrentPage(getPage());
    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <div className="app-shell">
      <Navbar currentPage={currentPage} modulePages={modulePages} />
      <main className={`main-content${currentPage === "login" ? " login-main-content" : ""}${currentPage === "home" ? " home-main-content" : ""}`}>
        {currentPage === "login"
          ? <LoginPage />
          : currentPage === "registro"
            ? <RegistrationPage />
            : currentPage === "perfil"
              ? <ProfilePage />
            : currentPage === "servicios"
            ? <ServicesPage />
            : currentPage === "home"
              ? <HomePage />
              : <PlaceholderPage page={currentPage} />}
      </main>
      <Footer />
    </div>
  );
}

export default App;
