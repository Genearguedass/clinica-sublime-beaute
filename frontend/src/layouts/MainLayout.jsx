import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

function MainLayout({ currentPage, modulePages, children }) {
  const mainClasses = [
    "main-content",
    currentPage === "login" ? "login-main-content" : "",
    currentPage === "home" ? "home-main-content" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className="app-shell">
      <Navbar currentPage={currentPage} modulePages={modulePages} />
      <main className={mainClasses}>{children}</main>
      <Footer />
    </div>
  );
}

export default MainLayout;
