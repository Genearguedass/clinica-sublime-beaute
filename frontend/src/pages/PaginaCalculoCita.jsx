import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  mostrarDuracion,
  mostrarPrecio,
} from "../lib/servicioUtils.js";
import {
  obtenerServicios,
  obtenerServiciosAdicionales,
} from "../services/catalogosService.js";

function PaginaCalculoCita() {
  const [servicios, setServicios] = useState([]);
  const [adicionales, setAdicionales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [feedback, setFeedback] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      servicioId: "",
      adicionalIds: [],
    },
  });

  const servicioId = watch("servicioId");
  const servicioSeleccionado = servicios.find(
    (servicio) => servicio.id === Number(servicioId)
  );
  const adicionalesSeleccionados = watch("adicionalIds", []);
  const costoAdicionales = adicionales
    .filter((adicional) => adicionalesSeleccionados.includes(adicional.id))
    .reduce((total, adicional) => total + Number(adicional.precio), 0);
  const costoTotal = servicioSeleccionado
    ? Number(servicioSeleccionado.precioBase) + costoAdicionales
    : null;

  useEffect(() => {
    let sigueActivo = true;

    async function cargarCatalogos() {
      setCargando(true);
      setError("");

      try {
        const [datosServicios, datosAdicionales] = await Promise.all([
          obtenerServicios(),
          obtenerServiciosAdicionales(),
        ]);
        if (sigueActivo) {
          setServicios(datosServicios.filter((servicio) => servicio.activo));
          setAdicionales(datosAdicionales.filter((adicional) => adicional.activo));
        }
      } catch (errorConsulta) {
        if (sigueActivo) setError(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargando(false);
      }
    }

    cargarCatalogos();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  const onSubmit = () => {
    setFeedback("Cálculo actualizado. Aún no se ha creado ninguna cita.");
  };

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="appointment-calculation-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · AGENDA</p>
        <h1 id="appointment-calculation-title">Calcular costo y duración</h1>
        <p>Elige un servicio principal y, si quieres, agrega opciones adicionales.</p>
      </section>

      {cargando ? (
        <p className="services-message" role="status">Cargando servicios…</p>
      ) : error ? (
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los servicios: {error}</p>
          <button type="button" onClick={() => setIntento(intento + 1)}>
            Intentar de nuevo
          </button>
        </div>
      ) : servicios.length === 0 ? (
        <p className="services-message">No hay servicios activos para calcular una cita.</p>
      ) : (
        <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
          <form
            className="login-form service-create-form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label htmlFor="appointment-service">
                Servicio principal <span className="register-required">*</span>
              </label>
              <select
                id="appointment-service"
                aria-required="true"
                aria-invalid={Boolean(errors.servicioId)}
                {...register("servicioId", {
                  required: "Selecciona un servicio principal.",
                })}
              >
                <option value="">Selecciona un servicio</option>
                {servicios.map((servicio) => (
                  <option key={servicio.id} value={servicio.id}>
                    {servicio.nombre}
                  </option>
                ))}
              </select>
              {errors.servicioId && (
                <p className="register-field-error" role="alert">{errors.servicioId.message}</p>
              )}
            </div>

            <fieldset className="grid gap-3">
              <legend className="text-sm font-semibold text-[var(--coffee)]">
                Servicios adicionales <span className="text-[var(--muted)]">(opcional)</span>
              </legend>
              {adicionales.length > 0 ? (
                <Controller
                  control={control}
                  name="adicionalIds"
                  render={({ field }) => (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {adicionales.map((adicional) => (
                        <label
                          className="flex items-center gap-2 rounded-md border border-[var(--line)] p-3 text-sm font-normal"
                          key={adicional.id}
                        >
                          <input
                            type="checkbox"
                            checked={field.value.includes(adicional.id)}
                            onChange={(event) => {
                              const ids = event.target.checked
                                ? [...field.value, adicional.id]
                                : field.value.filter((id) => id !== adicional.id);
                              field.onChange(ids);
                              setFeedback("");
                            }}
                          />
                          <span>{adicional.nombre} · {mostrarPrecio(adicional.precio)}</span>
                        </label>
                      ))}
                    </div>
                  )}
                />
              ) : (
                <p className="services-message">No hay servicios adicionales activos.</p>
              )}
            </fieldset>

            <Card className="gap-3 border border-[var(--line)] bg-[#fffdfa] p-4 ring-0">
              <h2 className="text-base font-semibold text-[var(--coffee)]">Resumen estimado</h2>
              <p>
                Servicio: <strong>{servicioSeleccionado?.nombre || "Selecciona un servicio"}</strong>
              </p>
              <p>
                Costo del servicio: <strong>{servicioSeleccionado
                  ? mostrarPrecio(servicioSeleccionado.precioBase)
                  : "—"}</strong>
              </p>
              <p>Costo de adicionales: <strong>{mostrarPrecio(costoAdicionales)}</strong></p>
              <p>
                Costo total: <strong>{costoTotal === null ? "—" : mostrarPrecio(costoTotal)}</strong>
              </p>
              <p>
                Duración: <strong>{servicioSeleccionado
                  ? mostrarDuracion(servicioSeleccionado.duracionMinutos)
                  : "—"}</strong>
              </p>
            </Card>

            {feedback && <p className="register-feedback" role="status">{feedback}</p>}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Calculando…" : "Calcular"}
            </Button>
          </form>
        </Card>
      )}

      <Button asChild className="mt-6" variant="outline">
        <Link to="/citas">Volver a citas</Link>
      </Button>
    </div>
  );
}

export default PaginaCalculoCita;
