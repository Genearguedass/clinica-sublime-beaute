// Formulario para vincular una cuenta con especialidad y servicios.

import { Checkbox } from "../components/ui/checkbox.jsx";
import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import {
  crearEmpleado,
  obtenerEmpleados,
  obtenerEspecialidades,
  obtenerServicios,
  obtenerUsuariosPorRol,
} from "../services/catalogosService.js";

function ErrorCampo({ error }) {
  return error ? (
    <p className="register-field-error" role="alert">{error.message}</p>
  ) : null;
}

function nombreUsuario(usuario) {
  return [usuario.nombre, usuario.primerApellido, usuario.segundoApellido]
    .filter(Boolean)
    .join(" ");
}

function PaginaCrearEmpleado() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [empleadosExistentes, setEmpleadosExistentes] = useState([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [errorDatos, setErrorDatos] = useState("");
  const [intento, setIntento] = useState(0);
  const {
    register,
    handleSubmit,
    control,
    reset,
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
      setCargandoDatos(true);
      setErrorDatos("");

      try {
        const [datosUsuarios, datosEspecialidades, datosServicios, datosEmpleados] =
          await Promise.all([
            obtenerUsuariosPorRol("Empleado"),
            obtenerEspecialidades(),
            obtenerServicios(),
            obtenerEmpleados(),
          ]);

        if (sigueActivo) {
          setUsuarios(datosUsuarios);
          setEspecialidades(datosEspecialidades.filter((especialidad) => especialidad.activo));
          setServicios(datosServicios.filter((servicio) => servicio.activo));
          setEmpleadosExistentes(datosEmpleados);
        }
      } catch (errorConsulta) {
        if (sigueActivo) setErrorDatos(errorConsulta.message);
      } finally {
        if (sigueActivo) setCargandoDatos(false);
      }
    }

    cargarDatos();

    return () => {
      sigueActivo = false;
    };
  }, [intento]);

  const usuariosDisponibles = usuarios.filter(
    (usuario) => usuario.activo && !usuario.empleado
  );

  // Prepara la cuenta y el perfil para que el API registre al empleado.
  const onSubmit = async (datos) => {
    const datosEmpleado = {
      ...datos,
      descripcion: datos.descripcion || null,
    };

    try {
      await crearEmpleado(datosEmpleado);
      navigate("/empleados", {
        state: { mensajeExito: "Empleado creado correctamente." },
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
      <section className="services-page-intro" aria-labelledby="create-employee-title">
        <p className="eyebrow">SUBLIME BEAUTÉ · EQUIPO</p>
        <h1 id="create-employee-title">Crear empleado</h1>
        <p>Asocia una cuenta de empleado con su especialidad y servicios.</p>
      </section>

      <Card className="mx-auto w-full max-w-3xl gap-5 p-6">
        {cargandoDatos ? (
          <p className="services-message" role="status">Cargando cuentas y catálogos…</p>
        ) : errorDatos ? (
          <div className="services-message services-error" role="alert">
            <p>No se pudieron cargar los datos para crear el empleado: {errorDatos}</p>
            <button type="button" onClick={() => setIntento(intento + 1)}>
              Intentar de nuevo
            </button>
          </div>
        ) : (
          <form
            className="login-form service-create-form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label htmlFor="employee-user">Cuenta de empleado <span className="register-required">*</span></label>
              <Select
                id="employee-user"
                aria-required="true"
                aria-invalid={Boolean(errors.usuarioId)}
                {...register("usuarioId", {
                  required: "Selecciona una cuenta de empleado.",
                  setValueAs: (valor) => Number(valor),
                  validate: (valor) => valor > 0 || "Selecciona una cuenta válida.",
                })}
              >
                <option value="">Selecciona una cuenta registrada</option>
                {usuariosDisponibles.map((usuario) => (
                  <option key={usuario.id} value={usuario.id}>
                    {nombreUsuario(usuario)} · {usuario.correo}
                  </option>
                ))}
              </Select>
              {usuariosDisponibles.length === 0 && (
                <p className="register-field-error">No hay cuentas de empleado disponibles para asociar.</p>
              )}
              <ErrorCampo error={errors.usuarioId} />
            </div>

            <div>
              <label htmlFor="employee-specialty">Especialidad <span className="register-required">*</span></label>
              <Select
                id="employee-specialty"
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
            </div>

            <div>
              <label htmlFor="employee-code">Código de empleado <span className="register-required">*</span></label>
              <Input
                id="employee-code"
                type="text"
                minLength={3}
                maxLength={30}
                aria-required="true"
                aria-invalid={Boolean(errors.codigoEmpleado)}
                {...register("codigoEmpleado", {
                  required: "El código es obligatorio.",
                  minLength: { value: 3, message: "Escribe al menos 3 caracteres." },
                  maxLength: { value: 30, message: "No superes los 30 caracteres." },
                  pattern: {
                    value: /^[A-Za-z0-9_-]+$/,
                    message: "Usa solo letras, números, guiones o guiones bajos.",
                  },
                  validate: (valor) => {
                    const codigo = valor.trim().toLocaleUpperCase("es");
                    const duplicado = empleadosExistentes.some(
                      (empleado) => empleado.codigoEmpleado?.toLocaleUpperCase("es") === codigo
                    );
                    return !duplicado || "Ese código ya está registrado.";
                  },
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              <ErrorCampo error={errors.codigoEmpleado} />
            </div>

            <div>
              <label htmlFor="employee-description">Descripción <span>(opcional)</span></label>
              <Textarea
                id="employee-description"
                rows={3}
                maxLength={500}
                aria-invalid={Boolean(errors.descripcion)}
                {...register("descripcion", {
                  maxLength: { value: 500, message: "No superes los 500 caracteres." },
                  validate: (valor) =>
                    !valor || valor.trim().length >= 3 || "Escribe al menos 3 caracteres o deja el campo vacío.",
                  setValueAs: (valor) => valor.trim(),
                })}
              />
              <ErrorCampo error={errors.descripcion} />
            </div>

            <fieldset className="grid gap-3" aria-invalid={Boolean(errors.servicioIds)}>
              <legend className="text-sm font-semibold text-[var(--coffee)]">
                Servicios que puede atender <span className="register-required">*</span>
              </legend>
              {servicios.length > 0 ? (
                <Controller
                  control={control}
                  name="servicioIds"
                  rules={{
                    validate: (ids) => ids.length > 0 || "Selecciona al menos un servicio.",
                  }}
                  render={({ field }) => (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {servicios.map((servicio) => (
                        <label
                          className="flex items-center gap-2 rounded-md border border-[var(--line)] p-3 text-sm font-normal"
                          key={servicio.id}
                        >
                          <Checkbox
                            type="checkbox"
                            checked={field.value.includes(servicio.id)}
                            onChange={(event) => {
                              const siguiente = event.target.checked
                                ? [...field.value, servicio.id]
                                : field.value.filter((idServicio) => idServicio !== servicio.id);
                              field.onChange(siguiente);
                            }}
                          />
                          <span>{servicio.nombre}</span>
                        </label>
                      ))}
                    </div>
                  )}
                />
              ) : (
                <p className="services-message">No hay servicios activos para asignar.</p>
              )}
              <ErrorCampo error={errors.servicioIds} />
            </fieldset>

            {errors.root?.server && (
              <p className="register-field-error" role="alert">
                {errors.root.server.message}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                className="w-full"
                type="submit"
                disabled={isSubmitting || usuariosDisponibles.length === 0 || servicios.length === 0 || especialidades.length === 0}
              >
                {isSubmitting ? "Guardando empleado…" : "Crear empleado"}
              </Button>
              <Button className="w-full" type="button" variant="outline" onClick={() => reset()} disabled={isSubmitting}>
                Limpiar campos
              </Button>
            </div>
          </form>
        )}
      </Card>

      <Button asChild className="mt-6" variant="outline">
        <Link to="/empleados">Volver a empleados</Link>
      </Button>
    </div>
  );
}

export default PaginaCrearEmpleado;
