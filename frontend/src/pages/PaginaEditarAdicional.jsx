// Permite editar los datos de un servicio adicional.

import { Input } from "../components/ui/input.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import {
  actualizarServicioAdicional,
  obtenerServicioAdicionalPorId,
} from "../services/catalogosService.js";

function ErrorCampo({ error }) {
  return error ? <p className="register-field-error" role="alert">{error.message}</p> : null;
}

function PaginaEditarAdicional() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = obtenerTokenSesion();
  const [adicional, setAdicional] = useState(null);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [intento, setIntento] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: { nombre: "", descripcion: "", precio: "" },
  });

  useEffect(() => {
    let sigueActivo = true;

    async function cargarDatos() {
      setCargando(true);
      setErrorCarga("");
      if (!token) {
        setAutorizado(false);
        setCargando(false);
        return;
      }

      try {
        const usuario = await consultarApi("/usuarios/perfil", token);
        if (usuario.rol?.nombre !== "Administrador") {
          if (sigueActivo) {
            setAutorizado(false);
            setCargando(false);
          }
          return;
        }
        if (sigueActivo) setAutorizado(true);

        const datos = await obtenerServicioAdicionalPorId(id);
        if (!sigueActivo) return;
        setAdicional(datos);
        reset({
          nombre: datos.nombre || "",
          descripcion: datos.descripcion || "",
          precio: Number(datos.precio),
        });
      } catch (errorConsulta) {
        if (sigueActivo) setErrorCarga(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarDatos();
    return () => { sigueActivo = false; };
  }, [id, intento, reset, token]);

  // Envía al API los campos editados del servicio adicional.
  const onSubmit = async (datos) => {
    try {
      await actualizarServicioAdicional(id, {
        ...datos,
        precio: Number(datos.precio),
      }, token);
      navigate(`/adicionales/${id}`, {
        state: { mensajeExito: "Servicio adicional actualizado correctamente." },
      });
    } catch (errorActualizacion) {
      setError("root.server", {
        type: "server",
        message: errorActualizacion.message,
      });
    }
  };

  if (cargando) return <p className="services-message" role="status">Cargando servicio adicional…</p>;
  if (errorCarga) {
    return (
      <div className="services-page">
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar el servicio adicional: {errorCarga}</p>
          <button type="button" onClick={() => setIntento((actual) => actual + 1)}>Intentar de nuevo</button>
        </div>
        <Button asChild variant="outline"><Link to={`/adicionales/${id}`}>Volver al detalle</Link></Button>
      </div>
    );
  }
  if (!token || !autorizado) {
    return (
      <div className="services-page">
        <p className="services-message" role="alert">Solo el Administrador puede editar servicios adicionales.</p>
        <Button asChild variant="outline"><Link to={adicional ? `/adicionales/${id}` : "/adicionales"}>Volver</Link></Button>
      </div>
    );
  }
  if (!adicional) return <p className="services-message">No se encontró el servicio adicional solicitado.</p>;

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="edit-addon-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="edit-addon-title">Editar servicio adicional</h1>
        <p>Actualiza la información de esta opción complementaria.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        <form className="login-form service-create-form" noValidate onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="edit-addon-name">Nombre <span className="register-required">*</span></label>
            <Input id="edit-addon-name" type="text" maxLength={120} aria-invalid={Boolean(errors.nombre)} {...register("nombre", {
              required: "El nombre es obligatorio.",
              minLength: { value: 3, message: "Escribe al menos 3 caracteres." },
              maxLength: { value: 120, message: "No superes los 120 caracteres." },
              setValueAs: (valor) => valor.trim(),
            })} />
            <ErrorCampo error={errors.nombre} />
          </div>

          <div>
            <label htmlFor="edit-addon-description">Descripción <span className="register-required">*</span></label>
            <Textarea id="edit-addon-description" rows={4} maxLength={500} aria-invalid={Boolean(errors.descripcion)} {...register("descripcion", {
              required: "La descripción es obligatoria.",
              minLength: { value: 10, message: "Escribe al menos 10 caracteres." },
              maxLength: { value: 500, message: "No superes los 500 caracteres." },
              setValueAs: (valor) => valor.trim(),
            })} />
            <ErrorCampo error={errors.descripcion} />
          </div>

          <div>
            <label htmlFor="edit-addon-price">Precio (₡) <span className="register-required">*</span></label>
            <Input id="edit-addon-price" type="number" min="0" max="99999999.99" step="0.01" aria-invalid={Boolean(errors.precio)} {...register("precio", {
              required: "El precio es obligatorio.",
              valueAsNumber: true,
              min: { value: 0, message: "El precio debe ser igual o mayor que cero." },
              max: { value: 99999999.99, message: "El precio supera el máximo permitido." },
              validate: (valor) => Number.isFinite(valor) || "Escribe un precio válido.",
            })} />
            <ErrorCampo error={errors.precio} />
          </div>

          {errors.root?.server && <p className="register-field-error" role="alert">{errors.root.server.message}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando cambios…" : "Guardar cambios"}
            </Button>
            <Button className="w-full" type="button" variant="outline" onClick={() => { reset(); clearErrors(); }} disabled={isSubmitting}>
              Restablecer cambios
            </Button>
          </div>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline"><Link to={`/adicionales/${id}`}>Volver al detalle</Link></Button>
    </div>
  );
}

export default PaginaEditarAdicional;
