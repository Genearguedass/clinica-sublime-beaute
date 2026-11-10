const pageContent = {
  registro: {
    title: "Registro de clientes",
    description: "Aquí estará el formulario para registrar nuevos clientes.",
  },
  perfil: {
    title: "Perfil",
    description: "Aquí se mostrará la información del usuario que inició sesión.",
  },
  adicionales: {
    title: "Servicios adicionales",
    description: "Aquí se consultarán y administrarán los servicios adicionales.",
  },
  empleados: {
    title: "Empleados",
    description: "Aquí se consultará y administrará la información del personal.",
  },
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

function PlaceholderPage({ page }) {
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

export default PlaceholderPage;
