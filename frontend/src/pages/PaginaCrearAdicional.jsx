import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";

function ErrorCampo({ error }) {
  return error ? (
    <p className="register-field-error" role="alert">{error.message}</p>
  ) : null;
}

function PaginaCrearAdicional() {
  const [feedback, setFeedback] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nombre: "",
      descripcion: "",
      precio: "",
    },
  });

  const onSubmit = () => {
    setFeedback(
      "Los datos del servicio adicional son válidos. Su conexión con el API se agregará en la clase 22."
    );
  };

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="create-addon-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="create-addon-title">Crear servicio adicional</h1>
        <p>Completa la información de la opción complementaria.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        <form
          className="login-form service-create-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <div>
            <label htmlFor="addon-name">Nombre <span className="register-required">*</span></label>
            <input
              id="addon-name"
              type="text"
              maxLength={120}
              aria-required="true"
              aria-invalid={Boolean(errors.nombre)}
              {...register("nombre", {
                required: "El nombre es obligatorio.",
                minLength: { value: 3, message: "Escribe al menos 3 caracteres." },
                maxLength: { value: 120, message: "No superes los 120 caracteres." },
                setValueAs: (valor) => valor.trim(),
              })}
            />
            <ErrorCampo error={errors.nombre} />
          </div>

          <div>
            <label htmlFor="addon-description">Descripción <span className="register-required">*</span></label>
            <textarea
              id="addon-description"
              rows={4}
              maxLength={500}
              aria-required="true"
              aria-invalid={Boolean(errors.descripcion)}
              {...register("descripcion", {
                required: "La descripción es obligatoria.",
                minLength: { value: 10, message: "Escribe al menos 10 caracteres." },
                maxLength: { value: 500, message: "No superes los 500 caracteres." },
                setValueAs: (valor) => valor.trim(),
              })}
            />
            <ErrorCampo error={errors.descripcion} />
          </div>

          <div>
            <label htmlFor="addon-price">Precio (₡) <span className="register-required">*</span></label>
            <input
              id="addon-price"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              aria-required="true"
              aria-invalid={Boolean(errors.precio)}
              {...register("precio", {
                required: "El precio es obligatorio.",
                valueAsNumber: true,
                validate: (valor) => Number.isFinite(valor) || "Escribe un precio válido.",
                min: { value: 0, message: "El precio debe ser igual o mayor que cero." },
                max: { value: 99999999.99, message: "El precio supera el máximo permitido." },
              })}
            />
            <ErrorCampo error={errors.precio} />
          </div>

          {feedback && <p className="register-feedback" role="status">{feedback}</p>}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Validando…" : "Validar servicio adicional"}
          </Button>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline">
        <Link to="/adicionales">Volver a servicios adicionales</Link>
      </Button>
    </div>
  );
}

export default PaginaCrearAdicional;
