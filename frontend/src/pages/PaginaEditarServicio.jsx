// Permite editar un servicio y reemplazar su imagen.

import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import CargadorImagen from "../components/CargadorImagen.jsx";
import { obtenerImagenServicio, usarImagenLocalSiFalla } from "../lib/servicioUtils.js";
import { obtenerTokenSesion } from "../lib/session.js";
import { consultarApi, subirImagen } from "../services/api.js";
import { actualizarServicio, obtenerEspecialidades, obtenerServicioPorId } from "../services/catalogosService.js";

function ErrorCampo({ error }) {
  return error ? <p className="register-field-error" role="alert">{error.message}</p> : null;
}

function PaginaEditarServicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = obtenerTokenSesion();
  const [servicio, setServicio] = useState(null);
  const [especialidades, setEspecialidades] = useState([]);
  const [imagenNueva, setImagenNueva] = useState(null);
  const [claveImagen, setClaveImagen] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [autorizado, setAutorizado] = useState(false);
  const [intento, setIntento] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" });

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

        // Se carga el servicio actual junto con las especialidades disponibles para editarlo.
        const [datosServicio, datosEspecialidades] = await Promise.all([
          obtenerServicioPorId(id),
          obtenerEspecialidades(),
        ]);
        if (!sigueActivo) return;
        setServicio(datosServicio);
        setEspecialidades(datosEspecialidades.filter((especialidad) => especialidad.activo));
        reset({
          nombre: datosServicio.nombre || "",
          descripcion: datosServicio.descripcion || "",
          precioBase: Number(datosServicio.precioBase),
          duracionMinutos: Number(datosServicio.duracionMinutos),
          especialidadId: Number(datosServicio.especialidadId || datosServicio.especialidad?.id),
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

  const onSubmit = async (datos) => {
    clearErrors("root.server");
    if (!imagenNueva && !servicio?.imagen) {
      setError("imagen", { type: "required", message: "Selecciona una imagen para este servicio." });
      return;
    }

    try {
      // Sube la imagen nueva si se eligió una; de lo contrario conserva la actual.
      const nombreImagen = imagenNueva ? await subirImagen(imagenNueva) : servicio.imagen;
      await actualizarServicio(id, {
        ...datos,
        precioBase: Number(datos.precioBase),
        duracionMinutos: Number(datos.duracionMinutos),
        especialidadId: Number(datos.especialidadId),
        imagen: nombreImagen || null,
      }, token);
      navigate(`/servicios/${id}`, { state: { mensajeExito: "Servicio actualizado correctamente." } });
    } catch (errorActualizacion) {
      setError("root.server", { type: "server", message: errorActualizacion.message });
    }
  };

  if (cargando) return <p className="services-message" role="status">Cargando servicio…</p>;
  if (errorCarga) {
    return (
      <div className="services-page">
        <div className="services-message services-error" role="alert">
          <p>No se pudo cargar el servicio: {errorCarga}</p>
          <button type="button" onClick={() => setIntento((actual) => actual + 1)}>Intentar de nuevo</button>
        </div>
        <Button asChild variant="outline"><Link to={`/servicios/${id}`}>Volver al detalle</Link></Button>
      </div>
    );
  }
  if (!token || !autorizado) {
    return (
      <div className="services-page">
        <p className="services-message" role="alert">Solo el Administrador puede editar servicios.</p>
        <Button asChild variant="outline"><Link to={servicio ? `/servicios/${id}` : "/servicios"}>Volver</Link></Button>
      </div>
    );
  }
  if (!servicio) return <p className="services-message">No se encontró el servicio solicitado.</p>;

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="edit-service-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · SERVICIOS</p>
        <h1 id="edit-service-title">Editar servicio</h1>
        <p>Actualiza los datos del tratamiento y conserva o reemplaza su imagen.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        <form className="login-form service-create-form" noValidate onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="edit-service-name">Nombre <span className="register-required">*</span></label>
            <Input id="edit-service-name" type="text" maxLength={120} aria-invalid={Boolean(errors.nombre)} {...register("nombre", {
              required: "El nombre es obligatorio.",
              minLength: { value: 3, message: "Escribe al menos 3 caracteres." },
              maxLength: { value: 120, message: "No superes los 120 caracteres." },
              setValueAs: (valor) => valor.trim(),
            })} />
            <ErrorCampo error={errors.nombre} />
          </div>

          <div>
            <label htmlFor="edit-service-description">Descripción <span className="register-required">*</span></label>
            <Textarea id="edit-service-description" rows={4} maxLength={500} aria-invalid={Boolean(errors.descripcion)} {...register("descripcion", {
              required: "La descripción es obligatoria.",
              minLength: { value: 10, message: "Escribe al menos 10 caracteres." },
              maxLength: { value: 500, message: "No superes los 500 caracteres." },
              setValueAs: (valor) => valor.trim(),
            })} />
            <ErrorCampo error={errors.descripcion} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-service-price">Precio base (₡) <span className="register-required">*</span></label>
              <Input id="edit-service-price" type="number" min="0.01" max="99999999.99" step="0.01" aria-invalid={Boolean(errors.precioBase)} {...register("precioBase", {
                required: "El precio es obligatorio.",
                valueAsNumber: true,
                min: { value: 0.01, message: "El precio debe ser mayor que cero." },
                max: { value: 99999999.99, message: "El precio supera el máximo permitido." },
                validate: (valor) => Number.isFinite(valor) || "Escribe un precio válido.",
              })} />
              <ErrorCampo error={errors.precioBase} />
            </div>
            <div>
              <label htmlFor="edit-service-duration">Duración (minutos) <span className="register-required">*</span></label>
              <Input id="edit-service-duration" type="number" min="15" max="480" step="1" aria-invalid={Boolean(errors.duracionMinutos)} {...register("duracionMinutos", {
                required: "La duración es obligatoria.",
                valueAsNumber: true,
                min: { value: 15, message: "La duración mínima es 15 minutos." },
                max: { value: 480, message: "La duración máxima es 480 minutos." },
                validate: (valor) => Number.isInteger(valor) || "Escribe un número entero de minutos.",
              })} />
              <ErrorCampo error={errors.duracionMinutos} />
            </div>
          </div>

          <div>
            <label htmlFor="edit-service-specialty">Especialidad <span className="register-required">*</span></label>
            {especialidades.length ? (
              <Select id="edit-service-specialty" aria-invalid={Boolean(errors.especialidadId)} {...register("especialidadId", {
                required: "Selecciona una especialidad.",
                setValueAs: (valor) => Number(valor),
                validate: (valor) => valor > 0 || "Selecciona una especialidad válida.",
              })}>
                <option value="">Selecciona una especialidad</option>
                {especialidades.map((especialidad) => <option key={especialidad.id} value={especialidad.id}>{especialidad.nombre}</option>)}
              </Select>
            ) : <p className="services-message">No hay especialidades activas disponibles.</p>}
            <ErrorCampo error={errors.especialidadId} />
          </div>

          <div className="grid gap-3">
            <p className="text-sm font-medium text-[var(--coffee)]">Imagen actual</p>
            <img
              className="service-detail-image max-h-64 rounded-lg object-cover"
              src={obtenerImagenServicio(servicio)}
              alt={`Imagen actual de ${servicio.nombre}`}
              onError={(event) => usarImagenLocalSiFalla(event, servicio)}
            />
            <CargadorImagen
              key={claveImagen}
              id="imagen-servicio-edicion"
              required={!servicio.imagen}
              onImageChange={(archivo) => {
                setImagenNueva(archivo);
                if (archivo) clearErrors("imagen");
                clearErrors("root.server");
              }}
            />
            <p className="text-xs text-[var(--muted)]">Si seleccionas una imagen nueva, reemplazará la actual.</p>
            <ErrorCampo error={errors.imagen} />
          </div>

          {errors.root?.server && <p className="register-field-error" role="alert">{errors.root.server.message}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full" type="submit" disabled={isSubmitting || especialidades.length === 0}>
              {isSubmitting ? "Guardando cambios…" : "Guardar cambios"}
            </Button>
            <Button
              className="w-full"
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                reset();
                clearErrors();
                setImagenNueva(null);
                setClaveImagen((actual) => actual + 1);
              }}
            >
              Restablecer cambios
            </Button>
          </div>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline"><Link to={`/servicios/${id}`}>Volver al detalle</Link></Button>
    </div>
  );
}

export default PaginaEditarServicio;
