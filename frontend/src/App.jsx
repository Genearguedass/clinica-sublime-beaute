import { BrowserRouter, Route, Routes } from "react-router-dom";
import PaginaInicio from "./pages/PaginaInicio.jsx";
import PaginaInicioSesion from "./pages/PaginaInicioSesion.jsx";
import PaginaRegistro from "./pages/PaginaRegistro.jsx";
import PaginaPerfil from "./pages/PaginaPerfil.jsx";
import PaginaServicios from "./pages/PaginaServicios.jsx";
import PaginaDetalleServicio from "./pages/PaginaDetalleServicio.jsx";
import PaginaEditarServicio from "./pages/PaginaEditarServicio.jsx";
import PaginaCrearServicio from "./pages/PaginaCrearServicio.jsx";
import PaginaServiciosAdicionales from "./pages/PaginaServiciosAdicionales.jsx";
import PaginaDetalleAdicional from "./pages/PaginaDetalleAdicional.jsx";
import PaginaEditarAdicional from "./pages/PaginaEditarAdicional.jsx";
import PaginaCrearAdicional from "./pages/PaginaCrearAdicional.jsx";
import PaginaEmpleados from "./pages/PaginaEmpleados.jsx";
import PaginaDetalleEmpleado from "./pages/PaginaDetalleEmpleado.jsx";
import PaginaEditarEmpleado from "./pages/PaginaEditarEmpleado.jsx";
import PaginaCrearEmpleado from "./pages/PaginaCrearEmpleado.jsx";
import PaginaAgendaEmpleado from "./pages/PaginaAgendaEmpleado.jsx";
import PaginaHorarios from "./pages/PaginaHorarios.jsx";
import PaginaRestricciones from "./pages/PaginaRestricciones.jsx";
import PaginaDetalleRestriccion from "./pages/PaginaDetalleRestriccion.jsx";
import PaginaCitas from "./pages/PaginaCitas.jsx";
import PaginaDetalleCita from "./pages/PaginaDetalleCita.jsx";
import PaginaEditarCita from "./pages/PaginaEditarCita.jsx";
import PaginaCalculoCita from "./pages/PaginaCalculoCita.jsx";
import PaginaAgendaDiaria from "./pages/PaginaAgendaDiaria.jsx";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import { modulePages } from "./routes/pageRoutes.js";

function App() {
  return (
    <BrowserRouter>
      <MainLayout modulePages={modulePages}>
        <Routes>
          <Route path="/" element={<PaginaInicio />} />
          <Route path="/login" element={<PaginaInicioSesion />} />
          <Route path="/registro" element={<PaginaRegistro />} />
          <Route path="/perfil" element={<PaginaPerfil />} />
          <Route path="/servicios/nuevo" element={<PaginaCrearServicio />} />
          <Route path="/servicios/:id/editar" element={<PaginaEditarServicio />} />
          <Route path="/servicios/:id" element={<PaginaDetalleServicio />} />
          <Route path="/servicios" element={<PaginaServicios />} />
          <Route path="/adicionales/nuevo" element={<PaginaCrearAdicional />} />
          <Route path="/adicionales/:id/editar" element={<PaginaEditarAdicional />} />
          <Route path="/adicionales/:id" element={<PaginaDetalleAdicional />} />
          <Route path="/adicionales" element={<PaginaServiciosAdicionales />} />
          <Route path="/empleados/nuevo" element={<PaginaCrearEmpleado />} />
          <Route path="/empleados/:id/editar" element={<PaginaEditarEmpleado />} />
          <Route path="/empleados/:id/agenda" element={<PaginaAgendaEmpleado />} />
          <Route path="/empleados/:id" element={<PaginaDetalleEmpleado />} />
          <Route path="/empleados" element={<PaginaEmpleados />} />
          <Route path="/horarios" element={<PaginaHorarios />} />
          <Route path="/restricciones/:id" element={<PaginaDetalleRestriccion />} />
          <Route path="/restricciones" element={<PaginaRestricciones />} />
          <Route path="/citas/calculo" element={<PaginaCalculoCita />} />
          <Route path="/agenda-diaria" element={<PaginaAgendaDiaria />} />
          <Route path="/citas/:id/editar" element={<PaginaEditarCita />} />
          <Route path="/citas/:id" element={<PaginaDetalleCita />} />
          <Route path="/citas" element={<PaginaCitas />} />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
