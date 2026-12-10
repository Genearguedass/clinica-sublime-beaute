// Presenta mensajes temporales para módulos aún no desarrollados.

// Textos temporales para los módulos que todavía no tienen pantalla propia.
const pageContent = {
  citas: {
    title: "Citas",
    description: "Aquí se consultarán y administrarán las citas de la clínica.",
  },
};

function PaginaProvisional({ page }) {
  const content = pageContent[page];

  if (!content) return null;

  return (
    <section className="placeholder-page" aria-labelledby="placeholder-title">
      <p className="eyebrow">MÓDULO</p>
      <h1 id="placeholder-title">{content.title}</h1>
      <p>{content.description}</p>
    </section>
  );
}

export default PaginaProvisional;
