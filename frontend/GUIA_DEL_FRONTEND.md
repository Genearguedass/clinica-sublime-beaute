# Guía sencilla del frontend

## Estructura

- `src/pages`: una pantalla por cada módulo o acción.
- `src/components`: piezas que se reutilizan en varias pantallas.
- `src/components/ui`: controles visuales reutilizables basados en shadcn y Radix.
- `src/layouts`: estructura común que rodea las páginas.
- `src/routes`: rutas que se muestran en la navegación.
- `src/hooks`: lógica compartida de React, como consultar el rol.
- `src/lib`: funciones para presentar datos y hacer cálculos en el navegador.
- `src/services`: comunicación HTTP con el API.
- `src/assets`: imágenes y otros archivos visuales locales.

## Cómo se comunica con el API

Las pantallas llaman funciones de `src/services/catalogosService.js` o `src/services/usuariosService.js`. Estas funciones usan `src/services/api.js`, que construye la solicitud HTTP, agrega el token de sesión cuando corresponde y procesa la respuesta.

En general, el API responde con `success` y `data`. El frontend usa `data`; si la solicitud falla, transforma el mensaje y los errores de validación del API para mostrarlos en la pantalla. El token se envía en el encabezado `Authorization: Bearer ...` cuando la operación requiere una sesión.

| Acción del frontend | Solicitud al API | Datos que envía o recibe |
|---|---|---|
| Iniciar sesión | `POST /usuarios/login` | Envía correo y contraseña; recibe los datos del usuario y el token de sesión. |
| Consultar perfil | `GET /usuarios/perfil` | Envía el token en `Authorization`; recibe la cuenta y su rol. |
| Registrar una cuenta | `POST /usuarios/registro` | Envía los datos de la cuenta de cliente. |
| Consultar servicios | `GET /servicios` | Recibe los servicios registrados. |
| Crear o editar servicio | `POST /servicios`, `PUT /servicios/:id` | Envía los datos del servicio y el nombre de imagen que devolvió el API. |
| Subir imagen | `POST /images/upload` | Envía el archivo; recibe `fileName` para guardarlo con el servicio. |
| Consultar empleados | `GET /empleados` | Recibe perfiles y servicios asignados. |
| Crear o editar empleado | `POST /empleados`, `PUT /empleados/:id` | Envía cuenta, especialidad, datos del perfil y servicios asignados. |
| Consultar horarios | `GET /horarios-atencion` | Recibe días y rangos de atención. |
| Consultar restricciones | `GET /restricciones-horario` | Recibe los bloqueos registrados. |
| Consultar disponibilidad | `POST /citas/disponibilidad` | Envía empleado, servicio, fecha y horas; recibe si el intervalo está disponible y el motivo cuando no lo está. |
| Registrar cita | `POST /citas` | Envía cliente, empleado, servicio, fecha, horas, adicionales, duración y costos. |
| Consultar citas | `GET /citas` o rutas por cliente/empleado | Recibe las citas que el API permite consultar según la sesión. |
| Editar cita | `PUT /citas/:id` | Envía los datos actualizados de la cita. |
| Cambiar o cancelar cita | `PATCH /citas/:id/estado`, `PATCH /citas/:id/cancelar` | Envía el estado nuevo o el motivo de cancelación. |
| Cerrar sesión | No envía una solicitud al API | Elimina el token guardado en el navegador. |

El API valida y guarda los datos. El frontend muestra sus respuestas, pero no reemplaza esas validaciones. Los formularios preparan los campos; las funciones de `services` realizan las solicitudes.

`src/services/api.js` es la capa común: `consultarApi` hace solicitudes GET, `enviarApi` hace POST, `actualizarApi` hace PUT y `modificarApi` hace PATCH. Todas revisan si el API respondió con error y convierten sus mensajes de validación en texto que el usuario pueda entender. `subirImagen` manda el archivo como `FormData` y devuelve el nombre que el API asigna a la imagen.

## Flujo de una pantalla

1. La ruta de `src/App.jsx` abre la página y verifica los permisos.
2. La página consulta los datos necesarios mediante una función de `src/services`.
3. Los componentes muestran esos datos y permiten completar acciones.
4. La página envía los cambios al API y presenta el resultado recibido.

Las funciones de `src/lib` ayudan con formato o cálculos locales, por ejemplo mostrar moneda, calcular la hora final o presentar un nombre. No guardan datos en la base de datos.
