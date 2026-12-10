// Permite iniciar sesión y guardar la sesión recibida del API.

import { Input } from "../components/ui/input.jsx";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import loginTreatmentPhoto from "../assets/tratamiento-estetico-login.png";
import { Button } from "../components/ui/button.jsx";
import { guardarTokenSesion } from "../lib/session.js";
import { enviarApi } from "../services/api.js";

function PaginaInicioSesion() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState(() => location.state?.mensajeExito || "");
  const [hayError, setHayError] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCargando(true);
    setMensaje("");
    setHayError(false);

    const formulario = new FormData(event.currentTarget);

    try {
      // El API comprueba las credenciales y devuelve el token de sesión.
      const resultado = await enviarApi("/usuarios/login", {
        correo: formulario.get("correo"),
        password: formulario.get("password"),
      });

      if (!resultado.token) {
        throw new Error("El API no devolvió un token de sesión.");
      }

      // El token se adjunta después a las solicitudes que requieren iniciar sesión.
      guardarTokenSesion(resultado.token);
      navigate("/", { replace: true });
    } catch (errorInicioSesion) {
      setHayError(true);
      setMensaje(errorInicioSesion.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="login-page" aria-labelledby="login-title">
      <div className="login-visual">
        <img
          src={loginTreatmentPhoto}
          alt="Profesional aplicando un tratamiento facial con un dispositivo a una paciente."
        />
      </div>

      <div className="login-card">
        <div className="login-card-heading">
          <p className="eyebrow">BIENVENIDA A SUBLIME BEAUTÉ</p>
          <h2 id="login-title">Iniciar sesión</h2>
          <p>Ingresa tus datos para acceder a tu cuenta.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Correo electrónico</label>
          <Input
            id="login-email"
            name="correo"
            type="email"
            autoComplete="username"
            placeholder="nombre@correo.com"
            required
          />

          <label htmlFor="login-password">Contraseña</label>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña"
            required
          />

          <Button
            className="mt-3 h-[50px] w-full cursor-pointer rounded-full text-[13px] font-semibold hover:bg-[var(--rose-action-hover)] disabled:cursor-wait"
            type="submit"
            disabled={cargando}
          >
            {cargando ? "Ingresando…" : "Iniciar sesión"}
          </Button>
        </form>
        {mensaje && (
          <p
            className={`login-feedback ${hayError ? "has-error" : "has-success"}`}
            role={hayError ? "alert" : "status"}
          >
            {mensaje}
          </p>
        )}
        <p className="register-login-link">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </div>
    </section>
  );
}

export default PaginaInicioSesion;
