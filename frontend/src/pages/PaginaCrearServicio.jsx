// Formulario para crear un servicio y subir su imagen.

import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import CargadorImagen from "../components/CargadorImagen.jsx";
import { crearServicio, obtenerEspecialidades } from "../services/catalogosService.js";
import { subirImagen } from "../services/api.js";

function ErrorCampo({ error }) {
  return error ? (
    <p className="register-field-error" role="alert">{error.message}</p>
  ) : null;
}

function PaginaCrearServicio() {
  const navigate = useNavigate();
  const [especialidades, setEspecialidades] = useState([]);
  const [cargandoEspecialidades, setCargandoEspecialidades] = useState(true);
  const [errorEspecialidades, setErrorEspecialidades] = useState("");
  const [intento, setIntento] = useState(0);
  const [imagen, setImagen] = useState(null);
  const [claveImagen, setClaveImagen] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      nombre: "",
      descripcion: "",
      precioBase: "",
      duracionMinutos: "",
      especialidadId: "",
    },
  });

  useEffect(() => {
    let sigueActivo = true;

    async function cargarEspecialidades() {
      setCargandoEspecialidades(true);
      setErrorEspecialidades("");

      try {
        const datos = await obtenerEspecialidades();
        if (sigueActivo) setEspecialidades(datos);
      } catch (errorConsulta) {
        if (sigueActivo) setErrorEspecialidades(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargandoEspecialidades(false);
      }
    }

    cargarEspecialidades();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  const onSubmit = async (datos) => {
    clearErrors("root.server");

    if (!imagen) {
      setError("imagen", {
        type: "required",
        message: "Selecciona una imagen para el servicio.",
      });
      return;
    }

    try {
      // Se sube el archivo y se guarda en el servicio el nombre que devuelve el API.
      const nombreImagen = await subirImagen(imagen);
      await crearServicio({ ...datos, imagen: nombreImagen });
      navigate("/servicios", {
        state: { mensajeExito: "Servicio creado correctamente." },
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
      <section className="services-page-intro" aria-labelledby="create-service-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="create-service-title">Crear servicio</h1>
        <p>Completa la información del tratamiento y agrega su imagen.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        <form
          className="login-form service-create-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <div>
            <label htmlFor="service-name">Nombre <span className="register-required">*</span></label>
            <Input
              id="service-name"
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
            <label htmlFor="service-description">Descripción <span className="register-required">*</span></label>
            <Textarea
              id="service-description"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="service-price">Precio base (₡) <span className="register-required">*</span></label>
              <Input
                id="service-price"
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                aria-required="true"
                aria-invalid={Boolean(errors.precioBase)}
                {...register("precioBase", {
                  required: "El precio es obligatorio.",
                  valueAsNumber: true,
                  validate: (valor) => Number.isFinite(valor) || "Escribe un precio válido.",
                  min: { value: 0.01, message: "El precio debe ser mayor que cero." },
                  max: { value: 99999999.99, message: "El precio supera el máximo permitido." },
                })}
              />
              <ErrorCampo error={errors.precioBase} />
            </div>

            <div>
              <label htmlFor="service-duration">Duración (minutos) <span className="register-required">*</span></label>
              <Input
                id="service-duration"
                type="number"
                min="15"
                max="480"
                step="1"
                aria-required="true"
                aria-invalid={Boolean(errors.duracionMinutos)}
                {...register("duracionMinutos", {
                  required: "La duración es obligatoria.",
                  valueAsNumber: true,
                  min: { value: 15, message: "La duración mínima es 15 minutos." },
                  max: { value: 480, message: "La duración máxima es 480 minutos." },
                  validate: (valor) => Number.isInteger(valor) || "Escribe un número entero de minutos.",
                })}
              />
              <ErrorCampo error={errors.duracionMinutos} />
            </div>
          </div>

          <div>
            <label htmlFor="service-specialty">Especialidad <span className="register-required">*</span></label>
            {cargandoEspecialidades ? (
              <p className="services-message" role="status">Cargando especialidades…</p>
            ) : errorEspecialidades ? (
              <div className="services-message services-error" role="alert">
                <p>No se pudieron cargar las especialidades: {errorEspecialidades}</p>
                <button type="button" onClick={() => setIntento(intento + 1)}>
                  Intentar de nuevo
                </button>
              </div>
            ) : especialidades.length > 0 ? (
              <>
                <Select
                  id="service-specialty"
                  aria-required="true"
                  aria-invalid={Boolean(errors.especialidadId)}
                  {...register("especialidadId", {
                    required: "Selecciona una especialidad.",
                    setValueAs: (valor) => Number(valor),
                    validate: (valor) => valor > 0 || "Selecciona una especialidad válida.",
                  })}
                >
                  <option value="">Selecciona una especialidad</option>
                  {especialidades.map((especialidad) => (
                    <option key={especialidad.id} value={especialidad.id}>
                      {especialidad.nombre}
                    </option>
                  ))}
                </Select>
                <ErrorCampo error={errors.especialidadId} />
              </>
            ) : (
              <p className="services-message">No hay especialidades disponibles.</p>
            )}
          </div>

          <CargadorImagen
            key={claveImagen}
            required
            onImageChange={(archivo) => {
              setImagen(archivo);
              if (archivo) clearErrors("imagen");
              clearErrors("root.server");
            }}
          />
          <ErrorCampo error={errors.imagen} />

          {errors.root?.server && (
            <p className="register-field-error" role="alert">
              {errors.root.server.message}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full" type="submit" disabled={isSubmitting || cargandoEspecialidades}>
              {isSubmitting ? "Guardando servicio…" : "Crear servicio"}
            </Button>
            <Button
              className="w-full"
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                reset();
                clearErrors();
                setImagen(null);
                setClaveImagen((actual) => actual + 1);
              }}
            >
              Limpiar campos
            </Button>
          </div>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline">
        <Link to="/servicios">Volver a servicios</Link>
      </Button>
    </div>
  );
}

export default PaginaCrearServicio;
