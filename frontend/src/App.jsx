// Define las rutas de la aplicación y qué roles pueden abrirlas.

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
import PaginaDetalleHorario from "./pages/PaginaDetalleHorario.jsx";
import PaginaRestricciones from "./pages/PaginaRestricciones.jsx";
import PaginaDetalleRestriccion from "./pages/PaginaDetalleRestriccion.jsx";
import PaginaCitas from "./pages/PaginaCitas.jsx";
import PaginaDetalleCita from "./pages/PaginaDetalleCita.jsx";
import PaginaEditarCita from "./pages/PaginaEditarCita.jsx";
import PaginaCalculoCita from "./pages/PaginaCalculoCita.jsx";
import PaginaAgendaDiaria from "./pages/PaginaAgendaDiaria.jsx";
import PaginaDisponibilidad from "./pages/PaginaDisponibilidad.jsx";
import PaginaNoEncontrada from "./pages/PaginaNoEncontrada.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";
import RutaSoloVisitantes from "./components/RutaSoloVisitantes.jsx";
import { modulePages } from "./routes/pageRoutes.js";

// Reúne los permisos para reutilizarlos en las rutas protegidas.
const roles = {
  administrador: ["Administrador"],
  personal: ["Administrador", "Empleado"],
  usuario: ["Administrador", "Empleado", "Cliente"],
};

function App() {
  return (
    <BrowserRouter>
      <MainLayout modulePages={modulePages}>
        <Routes>
          <Route path="/" element={<PaginaInicio />} />
          <Route path="/login" element={<PaginaInicioSesion />} />
          <Route
            path="/registro"
            element={
              <RutaSoloVisitantes>
                <PaginaRegistro />
              </RutaSoloVisitantes>
            }
          />
          <Route
            path="/perfil"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaPerfil />
              </RutaProtegida>
            }
          />
          <Route
            path="/servicios/nuevo"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaCrearServicio />
              </RutaProtegida>
            }
          />
          <Route
            path="/servicios/:id/editar"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaEditarServicio />
              </RutaProtegida>
            }
          />
          <Route
            path="/servicios/:id"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaDetalleServicio />
              </RutaProtegida>
            }
          />
          <Route
            path="/servicios"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaServicios />
              </RutaProtegida>
            }
          />
          <Route
            path="/adicionales/nuevo"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaCrearAdicional />
              </RutaProtegida>
            }
          />
          <Route
            path="/adicionales/:id/editar"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaEditarAdicional />
              </RutaProtegida>
            }
          />
          <Route
            path="/adicionales/:id"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaDetalleAdicional />
              </RutaProtegida>
            }
          />
          <Route
            path="/adicionales"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaServiciosAdicionales />
              </RutaProtegida>
            }
          />
          <Route
            path="/empleados/nuevo"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaCrearEmpleado />
              </RutaProtegida>
            }
          />
          <Route
            path="/empleados/:id/editar"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaEditarEmpleado />
              </RutaProtegida>
            }
          />
          <Route
            path="/empleados/:id/agenda"
            element={
              <RutaProtegida roles={roles.personal} recurso="agenda-empleado">
                <PaginaAgendaEmpleado />
              </RutaProtegida>
            }
          />
          <Route
            path="/empleados/:id"
            element={
              <RutaProtegida roles={roles.personal}>
                <PaginaDetalleEmpleado />
              </RutaProtegida>
            }
          />
          <Route
            path="/empleados"
            element={
              <RutaProtegida roles={roles.personal}>
                <PaginaEmpleados />
              </RutaProtegida>
            }
          />
          <Route
            path="/horarios"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaHorarios />
              </RutaProtegida>
            }
          />
          <Route
            path="/horarios/:id"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaDetalleHorario />
              </RutaProtegida>
            }
          />
          <Route
            path="/restricciones/:id"
            element={
              <RutaProtegida roles={roles.personal}>
                <PaginaDetalleRestriccion />
              </RutaProtegida>
            }
          />
          <Route
            path="/restricciones"
            element={
              <RutaProtegida roles={roles.personal}>
                <PaginaRestricciones />
              </RutaProtegida>
            }
          />
          <Route
            path="/citas/calculo"
            element={
              <RutaProtegida roles={roles.personal}>
                <PaginaCalculoCita />
              </RutaProtegida>
            }
          />
          <Route
            path="/disponibilidad"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaDisponibilidad />
              </RutaProtegida>
            }
          />
          <Route
            path="/agenda-diaria"
            element={
              <RutaProtegida roles={roles.administrador}>
                <PaginaAgendaDiaria />
              </RutaProtegida>
            }
          />
          <Route
            path="/citas/:id/editar"
            element={
              <RutaProtegida roles={roles.personal} recurso="cita">
                <PaginaEditarCita />
              </RutaProtegida>
            }
          />
          <Route
            path="/citas/:id"
            element={
              <RutaProtegida roles={roles.usuario} recurso="cita">
                <PaginaDetalleCita />
              </RutaProtegida>
            }
          />
          <Route
            path="/citas"
            element={
              <RutaProtegida roles={roles.usuario}>
                <PaginaCitas />
              </RutaProtegida>
            }
          />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
