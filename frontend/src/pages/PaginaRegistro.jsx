import { useState } from "react";
import { Link } from "react-router-dom";
import registrationPhoto from "../assets/tratamiento-estetico-login.png";

function PaginaRegistro() {
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    // La confirmación se valida aquí y no se enviará al API.
    if (formData.get("password") !== formData.get("confirmPassword")) {
      setFeedback("Las contraseñas no coinciden.");
      return;
    }

    setFeedback(
      "El formulario está listo; la conexión con el API se agregará en la siguiente etapa."
    );
  };

  return (
    <section className="login-page register-page" aria-labelledby="register-title">
      <div className="login-visual register-visual">
        <img
          src={registrationPhoto}
          alt="Profesional brindando atención estética a una paciente."
        />
      </div>

      <div className="login-card register-card">
        <div className="login-card-heading">
          <p className="eyebrow">SUBLIME BEAUTÉ</p>
          <h2 id="register-title">Crear cuenta</h2>
          <p>Regístrate como cliente para gestionar tus citas.</p>
        </div>

        {/* Los campos se nombran igual que los datos que solicita el API. */}
        <form className="login-form register-form" onSubmit={handleSubmit}>
          <div className="register-fields">
            <div className="register-field">
              <label htmlFor="register-name">Nombre</label>
              <input
                id="register-name"
                name="nombre"
                type="text"
                autoComplete="given-name"
                minLength="2"
                maxLength="100"
                required
              />
            </div>
            <div className="register-field">
              <label htmlFor="register-first-surname">Primer apellido</label>
              <input
                id="register-first-surname"
                name="primerApellido"
                type="text"
                autoComplete="family-name"
                minLength="2"
                maxLength="100"
                required
              />
            </div>
            <div className="register-field">
              <label htmlFor="register-second-surname">Segundo apellido <span>(opcional)</span></label>
              <input
                id="register-second-surname"
                name="segundoApellido"
                type="text"
                minLength="2"
                maxLength="100"
              />
            </div>
            <div className="register-field">
              <label htmlFor="register-phone">Teléfono <span>(opcional)</span></label>
              <input
                id="register-phone"
                name="telefono"
                type="tel"
                autoComplete="tel"
                minLength="8"
                maxLength="25"
                pattern="[0-9+()\\s-]+"
              />
            </div>
            <div className="register-field register-field-full">
              <label htmlFor="register-email">Correo electrónico</label>
              <input
                id="register-email"
                name="correo"
                type="email"
                autoComplete="email"
                maxLength="150"
                required
              />
            </div>
            <div className="register-field">
              <label htmlFor="register-password">Contraseña</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength="8"
                maxLength="100"
                pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{8,100}"
                aria-describedby="password-requirements"
                required
              />
            </div>
            <div className="register-field">
              <label htmlFor="register-confirm-password">Confirmar contraseña</label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength="8"
                maxLength="100"
                required
              />
            </div>
          </div>

          <p className="register-password-note" id="password-requirements">
            Usa al menos 8 caracteres, una mayúscula, una minúscula y un número.
          </p>
          {feedback && (
            <p className="register-feedback" role="status">
              {feedback}
            </p>
          )}
          <button type="submit">Crear cuenta</button>
        </form>
        <p className="register-login-link">
          ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </section>
  );
}

export default PaginaRegistro;
