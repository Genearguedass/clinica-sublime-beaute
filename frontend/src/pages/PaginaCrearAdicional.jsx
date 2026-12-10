// Formulario para registrar un servicio adicional.

import { Input } from "../components/ui/input.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { crearServicioAdicional } from "../services/catalogosService.js";

function ErrorCampo({ error }) {
  return error ? (
    <p className="register-field-error" role="alert">{error.message}</p>
  ) : null;
}

function PaginaCrearAdicional() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nombre: "",
      descripcion: "",
      precio: "",
    },
  });

  // Envía al API el nombre, la descripción y el precio del servicio adicional.
  const onSubmit = async (datos) => {
    try {
      await crearServicioAdicional(datos);
      navigate("/adicionales", {
        state: { mensajeExito: "Servicio adicional creado correctamente." },
      });
    } catch (errorCreacion) {
      setError("root.server", {
        type: "server",
        message: errorCreacion.message,
      });
    }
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
            <Input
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
            <Textarea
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
            <Input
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

          {errors.root?.server && (
            <p className="register-field-error" role="alert">
              {errors.root.server.message}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando servicio…" : "Crear servicio adicional"}
            </Button>
            <Button className="w-full" type="button" variant="outline" onClick={() => reset()} disabled={isSubmitting}>
              Limpiar campos
            </Button>
          </div>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline">
        <Link to="/adicionales">Volver a servicios adicionales</Link>
      </Button>
    </div>
  );
}

export default PaginaCrearAdicional;
