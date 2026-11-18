// Textos temporales para los módulos que todavía no tienen pantalla propia.
const pageContent = {
  horarios: {
    title: "Horarios",
    description: "Aquí se consultarán los horarios de atención.",
  },
  restricciones: {
    title: "Restricciones",
    description: "Aquí se consultarán las restricciones registradas.",
  },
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
