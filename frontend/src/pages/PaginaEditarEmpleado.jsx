// Permite editar la especialidad, descripción y servicios del empleado.

import { Checkbox } from "../components/ui/checkbox.jsx";
import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { consultarApi } from "../services/api.js";
import { obtenerTokenSesion } from "../lib/session.js";
import {
  actualizarEmpleado,
  obtenerEmpleadoPorId,
  obtenerEmpleados,
  obtenerEspecialidades,
  obtenerServicios,
} from "../services/catalogosService.js";

function ErrorCampo({ error }) {
  return error ? <p className="register-field-error" role="alert">{error.message}</p> : null;
}

function obtenerNombre(usuario = {}) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function PaginaEditarEmpleado() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = obtenerTokenSesion();
  const [empleado, setEmpleado] = useState(null);
  const [empleados, setEmpleados] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [autorizado, setAutorizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [intento, setIntento] = useState(0);
  const {
    register,
    handleSubmit,
    control,
    reset,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onBlur",
    defaultValues: {
      usuarioId: "",
      especialidadId: "",
      codigoEmpleado: "",
      descripcion: "",
      servicioIds: [],
    },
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
        const usuarioActual = await consultarApi("/usuarios/perfil", token);
        if (usuarioActual.rol?.nombre !== "Administrador") {
          if (sigueActivo) {
            setAutorizado(false);
            setCargando(false);
          }
          return;
        }
        if (sigueActivo) setAutorizado(true);

        const [datosEmpleado, listaEmpleados, listaEspecialidades, listaServicios] = await Promise.all([
          obtenerEmpleadoPorId(id),
          obtenerEmpleados(),
          obtenerEspecialidades(),
          obtenerServicios(),
        ]);
        if (!sigueActivo) return;

        setEmpleado(datosEmpleado);
        setEmpleados(listaEmpleados);
        setEspecialidades(listaEspecialidades.filter((especialidad) => especialidad.activo));
        setServicios(listaServicios.filter((servicio) => servicio.activo));
        reset({
          usuarioId: Number(datosEmpleado.usuarioId || datosEmpleado.usuario?.id),
          especialidadId: Number(datosEmpleado.especialidadId || datosEmpleado.especialidad?.id),
          codigoEmpleado: datosEmpleado.codigoEmpleado || "",
          descripcion: datosEmpleado.descripcion || "",
          servicioIds: (datosEmpleado.servicios || []).map((servicio) => Number(servicio.id)),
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

  // Envía al API la especialidad, descripción y servicios asignados actualizados.
  const onSubmit = async (datos) => {
    try {
      await actualizarEmpleado(id, {
        ...datos,
        usuarioId: Number(datos.usuarioId),
        especialidadId: Number(datos.especialidadId),
        servicioIds: datos.servicioIds.map(Number),
        descripcion: datos.descripcion.trim() || null,
      }, token);
      navigate(`/empleados/${id}`, {
        state: { mensajeExito: "Empleado actualizado correctamente." },
      });
    } catch (errorActualizacion) {
      setError("root.server", {
        type: "server",
        message: errorActualizacion.message,
      });
    }
  };

  if (cargando) return <p className="services-message" role="status">Cargando empleado y catálogos…</p>;
  if (errorCarga) {
    return (
      <div className="services-page">
        <div className="services-message services-error" role="alert">
          <p>No se pudieron cargar los datos del empleado: {errorCarga}</p>
          <button type="button" onClick={() => setIntento((actual) => actual + 1)}>Intentar de nuevo</button>
        </div>
        <Button asChild variant="outline"><Link to={`/empleados/${id}`}>Volver al detalle</Link></Button>
      </div>
    );
  }
  if (!token || !autorizado) {
    return (
      <div className="services-page">
        <p className="services-message" role="alert">Solo el Administrador puede editar empleados.</p>
        <Button asChild variant="outline"><Link to={empleado ? `/empleados/${id}` : "/empleados"}>Volver</Link></Button>
      </div>
    );
  }
  if (!empleado) return <p className="services-message">No se encontró el empleado solicitado.</p>;

  return (
    <div className="services-page">
      <section className="services-page-intro" aria-labelledby="edit-employee-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · EQUIPO</p>
        <h1 id="edit-employee-title">Editar empleado</h1>
        <p>Actualiza su especialidad, código, descripción y servicios asignados.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        <form className="login-form service-create-form" noValidate onSubmit={handleSubmit(onSubmit)}>
          <Input type="hidden" {...register("usuarioId")} />
          <div>
            <label>Cuenta de empleado</label>
            <p className="rounded-md border border-[var(--line)] bg-[#f8f5f2] px-3 py-2 text-sm">
              {obtenerNombre(empleado.usuario)} · {empleado.usuario?.correo}
            </p>
          </div>

          <div>
            <label htmlFor="edit-employee-specialty">Especialidad <span className="register-required">*</span></label>
            <Select id="edit-employee-specialty" aria-invalid={Boolean(errors.especialidadId)} {...register("especialidadId", {
              required: "Selecciona una especialidad.",
              setValueAs: (valor) => Number(valor),
              validate: (valor) => valor > 0 || "Selecciona una especialidad válida.",
            })}>
              <option value="">Selecciona una especialidad</option>
              {especialidades.map((especialidad) => <option key={especialidad.id} value={especialidad.id}>{especialidad.nombre}</option>)}
            </Select>
            <ErrorCampo error={errors.especialidadId} />
          </div>

          <div>
            <label htmlFor="edit-employee-code">Código de empleado <span className="register-required">*</span></label>
            <Input id="edit-employee-code" type="text" minLength={3} maxLength={30} aria-invalid={Boolean(errors.codigoEmpleado)} {...register("codigoEmpleado", {
              required: "El código es obligatorio.",
              minLength: { value: 3, message: "Escribe al menos 3 caracteres." },
              maxLength: { value: 30, message: "No superes los 30 caracteres." },
              pattern: { value: /^[A-Za-z0-9_-]+$/, message: "Usa solo letras, números, guiones o guiones bajos." },
              validate: (valor) => !empleados.some((otro) =>
                Number(otro.id) !== Number(id) &&
                otro.codigoEmpleado?.toLocaleUpperCase("es") === valor.trim().toLocaleUpperCase("es")
              ) || "Ese código ya está registrado.",
              setValueAs: (valor) => valor.trim(),
            })} />
            <ErrorCampo error={errors.codigoEmpleado} />
          </div>

          <div>
            <label htmlFor="edit-employee-description">Descripción <span>(opcional)</span></label>
            <Textarea id="edit-employee-description" rows={3} maxLength={500} aria-invalid={Boolean(errors.descripcion)} {...register("descripcion", {
              maxLength: { value: 500, message: "No superes los 500 caracteres." },
              validate: (valor) => !valor || valor.trim().length >= 3 || "Escribe al menos 3 caracteres o deja el campo vacío.",
              setValueAs: (valor) => valor.trim(),
            })} />
            <ErrorCampo error={errors.descripcion} />
          </div>

          <fieldset className="grid gap-3" aria-invalid={Boolean(errors.servicioIds)}>
            <legend className="text-sm font-semibold text-[var(--coffee)]">
              Servicios que puede atender <span className="register-required">*</span>
            </legend>
            {servicios.length ? (
              <Controller
                control={control}
                name="servicioIds"
                rules={{ validate: (ids) => ids.length > 0 || "Selecciona al menos un servicio." }}
                render={({ field }) => (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {servicios.map((servicio) => (
                      <label className="flex items-center gap-2 rounded-md border border-[var(--line)] p-3 text-sm font-normal" key={servicio.id}>
                        <Checkbox
                          type="checkbox"
                          checked={field.value.includes(Number(servicio.id))}
                          onChange={(event) => {
                            const siguiente = event.target.checked
                              ? [...field.value, Number(servicio.id)]
                              : field.value.filter((servicioId) => servicioId !== Number(servicio.id));
                            field.onChange(siguiente);
                          }}
                        />
                        <span>{servicio.nombre}</span>
                      </label>
                    ))}
                  </div>
                )}
              />
            ) : <p className="services-message">No hay servicios activos para asignar.</p>}
            <ErrorCampo error={errors.servicioIds} />
          </fieldset>

          {errors.root?.server && <p className="register-field-error" role="alert">{errors.root.server.message}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full" type="submit" disabled={isSubmitting || servicios.length === 0 || especialidades.length === 0}>
              {isSubmitting ? "Guardando cambios…" : "Guardar cambios"}
            </Button>
            <Button className="w-full" type="button" variant="outline" onClick={() => { reset(); clearErrors(); }} disabled={isSubmitting}>
              Restablecer cambios
            </Button>
          </div>
        </form>
      </Card>

      <Button asChild className="mt-6" variant="outline"><Link to={`/empleados/${id}`}>Volver al detalle</Link></Button>
    </div>
  );
}

export default PaginaEditarEmpleado;
