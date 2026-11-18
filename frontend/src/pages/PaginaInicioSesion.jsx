import loginTreatmentPhoto from "../assets/tratamiento-estetico-login.png";

function PaginaInicioSesion() {
  const handleSubmit = (event) => event.preventDefault();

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
            name="email"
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

          <button type="submit">Iniciar sesión</button>
        </form>
        <p className="register-login-link">
          ¿No tienes cuenta? <a href="#registro">Regístrate</a>
        </p>
      </div>
    </section>
  );
}

export default PaginaInicioSesion;
