// Registra una cuenta de cliente con los datos del formulario.

import { Input } from "../components/ui/input.jsx";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import registrationPhoto from "../assets/tratamiento-estetico-login.png";
import { Button } from "../components/ui/button.jsx";
import { registrarCliente } from "../services/usuariosService.js";

function PaginaRegistro() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nombre: "",
      primerApellido: "",
      segundoApellido: "",
      telefono: "",
      correo: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Envía los datos de la cuenta nueva al endpoint de registro del API.
  const onSubmit = async (datos) => {
    clearErrors("root.server");
    const datosCliente = {
      nombre: datos.nombre,
      primerApellido: datos.primerApellido,
      segundoApellido: datos.segundoApellido || null,
      telefono: datos.telefono || null,
      correo: datos.correo,
      password: datos.password,
    };

    try {
      await registrarCliente(datosCliente);
      navigate("/login", {
        state: { mensajeExito: "Cuenta creada. Ya puedes iniciar sesión." },
      });
    } catch (errorRegistro) {
      setError("root.server", {
        type: "server",
        message: errorRegistro.message,
      });
    }
  };

  const mostrarError = (id, error) => error && (
    <p className="register-field-error" id={id} role="alert">
      {error.message}
    </p>
  );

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
        <form
          className="login-form register-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="register-fields">
            <div className="register-field">
              <label htmlFor="register-name">Nombre <span className="register-required">*</span></label>
              <Input
                id="register-name"
                type="text"
                autoComplete="given-name"
                aria-required="true"
                aria-invalid={Boolean(errors.nombre)}
                aria-describedby={errors.nombre ? "register-name-error" : undefined}
                {...register("nombre", {
                  required: "El nombre es obligatorio.",
                  minLength: { value: 2, message: "Escribe al menos 2 caracteres." },
                  maxLength: { value: 100, message: "No superes los 100 caracteres." },
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              {mostrarError("register-name-error", errors.nombre)}
            </div>
            <div className="register-field">
              <label htmlFor="register-first-surname">Primer apellido <span className="register-required">*</span></label>
              <Input
                id="register-first-surname"
                type="text"
                autoComplete="family-name"
                aria-required="true"
                aria-invalid={Boolean(errors.primerApellido)}
                aria-describedby={errors.primerApellido ? "register-first-surname-error" : undefined}
                {...register("primerApellido", {
                  required: "El primer apellido es obligatorio.",
                  minLength: { value: 2, message: "Escribe al menos 2 caracteres." },
                  maxLength: { value: 100, message: "No superes los 100 caracteres." },
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              {mostrarError("register-first-surname-error", errors.primerApellido)}
            </div>
            <div className="register-field">
              <label htmlFor="register-second-surname">Segundo apellido <span>(opcional)</span></label>
              <Input
                id="register-second-surname"
                type="text"
                aria-invalid={Boolean(errors.segundoApellido)}
                aria-describedby={errors.segundoApellido ? "register-second-surname-error" : undefined}
                {...register("segundoApellido", {
                  minLength: { value: 2, message: "Escribe al menos 2 caracteres." },
                  maxLength: { value: 100, message: "No superes los 100 caracteres." },
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              {mostrarError("register-second-surname-error", errors.segundoApellido)}
            </div>
            <div className="register-field">
              <label htmlFor="register-phone">Teléfono <span>(opcional)</span></label>
              <Input
                id="register-phone"
                type="tel"
                autoComplete="tel"
                aria-invalid={Boolean(errors.telefono)}
                aria-describedby={errors.telefono ? "register-phone-error" : undefined}
                {...register("telefono", {
                  minLength: { value: 8, message: "Escribe al menos 8 caracteres." },
                  maxLength: { value: 25, message: "No superes los 25 caracteres." },
                  pattern: {
                    value: /^[0-9+()\s-]+$/,
                    message: "Usa solo números, espacios, paréntesis, + o guiones.",
                  },
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              {mostrarError("register-phone-error", errors.telefono)}
            </div>
            <div className="register-field register-field-full">
              <label htmlFor="register-email">Correo electrónico <span className="register-required">*</span></label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                aria-required="true"
                aria-invalid={Boolean(errors.correo)}
                aria-describedby={errors.correo ? "register-email-error" : undefined}
                {...register("correo", {
                  required: "El correo electrónico es obligatorio.",
                  maxLength: { value: 150, message: "No superes los 150 caracteres." },
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Escribe un correo electrónico válido.",
                  },
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              {mostrarError("register-email-error", errors.correo)}
            </div>
            <div className="register-field">
              <label htmlFor="register-password">Contraseña <span className="register-required">*</span></label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                aria-required="true"
                aria-describedby={errors.password
                  ? "password-requirements register-password-error"
                  : "password-requirements"}
                aria-invalid={Boolean(errors.password)}
                {...register("password", {
                  required: "La contraseña es obligatoria.",
                  minLength: { value: 8, message: "Usa al menos 8 caracteres." },
                  maxLength: { value: 100, message: "No superes los 100 caracteres." },
                  pattern: {
                    value: /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{8,100}$/,
                    message: "Incluye una mayúscula, una minúscula y un número.",
                  },
                  deps: "confirmPassword",
                })}
              />
              {mostrarError("register-password-error", errors.password)}
            </div>
            <div className="register-field">
              <label htmlFor="register-confirm-password">Confirmar contraseña <span className="register-required">*</span></label>
              <Input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                aria-required="true"
                maxLength={100}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? "register-confirm-password-error" : undefined}
                {...register("confirmPassword", {
                  required: "Confirma la contraseña.",
                  maxLength: { value: 100, message: "No superes los 100 caracteres." },
                  validate: (valor) =>
                    valor === getValues("password") || "Las contraseñas no coinciden.",
                })}
              />
              {mostrarError("register-confirm-password-error", errors.confirmPassword)}
            </div>
          </div>

          <p className="register-password-note" id="password-requirements">
            Los campos con * son obligatorios. Usa al menos 8 caracteres, una mayúscula, una minúscula y un número.
          </p>
          {errors.root?.server && (
            <p className="register-field-error" role="alert">
              {errors.root.server.message}
            </p>
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Button className="h-12 w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
            </Button>
            <Button className="h-12 w-full" type="button" variant="outline" onClick={() => { reset(); clearErrors(); }} disabled={isSubmitting}>
              Limpiar campos
            </Button>
          </div>
        </form>
        <p className="register-login-link">
          ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </section>
  );
}

export default PaginaRegistro;
