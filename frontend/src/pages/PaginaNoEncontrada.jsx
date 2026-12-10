// Muestra una salida clara cuando la ruta solicitada no existe.

import { Link } from "react-router-dom";

function PaginaNoEncontrada() {
  return (
    <section className="placeholder-page" aria-labelledby="not-found-title">
      <p className="eyebrow">SUBLIME BEAUTÉ</p>
      <h1 id="not-found-title">Página no encontrada</h1>
      <p>La dirección que buscas no corresponde a una página disponible.</p>
      <Link className="profile-login-link" to="/">
        Volver al inicio
      </Link>
    </section>
  );
}

export default PaginaNoEncontrada;
