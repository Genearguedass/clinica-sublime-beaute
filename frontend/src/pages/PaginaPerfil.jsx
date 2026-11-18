function PaginaPerfil() {
  return (
    <section className="profile-page" aria-labelledby="profile-title">
      {/* Encabezado de la pantalla de consulta del perfil. */}
      <header className="profile-page-heading">
        <p className="eyebrow">CUENTA PERSONAL</p>
        <h1 id="profile-title">Mi perfil</h1>
        <p>Consulta la información de tu cuenta.</p>
      </header>

      <div className="profile-layout">
        {/* Indica que todavía no hay una sesión iniciada. */}
        <section className="profile-summary-card" aria-labelledby="profile-session-title">
          <span className="profile-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M4.5 20c.7-3.5 3.4-5.5 7.5-5.5s6.8 2 7.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="profile-session-status">Sesión no iniciada</span>
          <h2 id="profile-session-title">Tu perfil personal</h2>
          <p>Inicia sesión para consultar la información asociada a tu cuenta.</p>
          <a className="profile-login-link" href="#login">Iniciar sesión</a>
        </section>

        <section className="profile-details-card" aria-labelledby="profile-details-title">
          <div className="profile-details-heading">
            <div>
              <p className="eyebrow">DATOS DE LA CUENTA</p>
              <h2 id="profile-details-title">Información personal</h2>
            </div>
          </div>
          <dl className="profile-info-list">
            <div>
              <dt>Nombre completo</dt>
              <dd>Disponible al iniciar sesión</dd>
            </div>
            <div>
              <dt>Correo electrónico</dt>
              <dd>Disponible al iniciar sesión</dd>
            </div>
            <div>
              <dt>Teléfono</dt>
              <dd>Disponible al iniciar sesión</dd>
            </div>
            <div>
              <dt>Rol</dt>
              <dd>Se determina desde tu cuenta</dd>
            </div>
          </dl>
          <p className="profile-data-note">Los datos del perfil se consultarán desde el sistema al iniciar sesión.</p>
        </section>
      </div>
    </section>
  );
}

export default PaginaPerfil;
