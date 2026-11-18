import { useState } from "react";
import loginTreatmentPhoto from "../assets/tratamiento-estetico-login.png";
import { enviarApi } from "../services/api.js";

function PaginaInicioSesion() {
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [hayError, setHayError] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCargando(true);
    setMensaje("");
    setHayError(false);

    const formulario = new FormData(event.currentTarget);

    try {
      const resultado = await enviarApi("/usuarios/login", {
        correo: formulario.get("correo"),
        password: formulario.get("password"),
      });

      if (!resultado.token) {
        throw new Error("El API no devolvió un token de sesión.");
      }

      sessionStorage.setItem("tokenAcceso", resultado.token);
      setMensaje("Inicio de sesión correcto. Tu sesión está activa.");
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
          <input
            id="login-email"
            name="correo"
            type="email"
            autoComplete="username"
            placeholder="nombre@correo.com"
            required
          />

          <label htmlFor="login-password">Contraseña</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña"
            required
          />

          <button type="submit" disabled={cargando}>
            {cargando ? "Ingresando…" : "Iniciar sesión"}
          </button>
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
          ¿No tienes cuenta? <a href="#registro">Regístrate</a>
        </p>
      </div>
    </section>
  );
}

export default PaginaInicioSesion;
