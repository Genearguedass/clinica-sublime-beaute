# Clínica Sublime Beauté

Proyecto web de gestión para la clínica de medicina estética y cuidado personal Sublime Beauté. Permite al público conocer los tratamientos y registrarse como cliente; al administrador mantener los servicios y el equipo; y al personal registrar y administrar citas. El sistema consulta horarios y restricciones, calcula el costo y la duración de cada tratamiento y verifica la disponibilidad del empleado antes de guardar una cita. Los clientes pueden consultar sus propias citas y cancelarlas cuando su estado lo permite.

**Repositorio:** [Clínica Sublime Beauté en GitHub](https://github.com/Genearguedass/clinica-sublime-beaute)

## Tecnologías

- React y Vite
- Tailwind CSS y componentes shadcn/ui
- React Router
- React Hook Form
- API existente con Prisma y base de datos MySQL/MariaDB

## Estructura del proyecto

```text
api/       API y configuración de base de datos suministradas para el curso
frontend/  aplicación React
docs/      enunciado, guía de desarrollo y documentación del proyecto
scripts/   script independiente para cargar datos de demostración
```

El trabajo de la aplicación se realiza en `frontend/`. La carpeta `api/` conserva el API del curso.

## Requisitos y ejecución local

- Node.js y npm
- MySQL o MariaDB configurado para el API

### 1. Configurar e iniciar el API

Configura la conexión a la base de datos en `api/.env` con los valores de tu entorno. Instala las dependencias e inicia el servidor:

Si utilizas XAMPP, inicia el módulo **MySQL** desde el panel de control; XAMPP lo distribuye como MariaDB. No es necesario iniciar Apache para este proyecto.

```bash
cd api
npm install
npm run init
```

`npm run init` se usa la primera vez para preparar la base, generar Prisma, cargar los catálogos base e iniciar el API. En las siguientes ocasiones, basta con:

```bash
npm run server
```

El API queda disponible en `http://localhost:3000` y su documentación Swagger en `http://localhost:3000/api-docs`.

### 2. Iniciar el frontend

En otra terminal, desde la raíz del repositorio:

```bash
cd frontend
npm install
npm run dev
```

Por defecto, el frontend consume el API en `http://localhost:3000`. Para usar otra dirección, configura `VITE_API_URL` en `frontend/.env`.

Para generar la compilación de producción:

```bash
cd frontend
npm run build
```

## Funcionalidades

- Inicio público, inicio de sesión, registro de clientes y perfil.
- Catálogo de servicios y servicios adicionales.
- Administración de servicios, adicionales y empleados según el rol.
- Consulta de horarios, restricciones y agendas.
- Registro, consulta y edición de citas, con cálculo de costo, duración y disponibilidad.
- Permisos diferenciados para administración, personal y clientes.

## Datos de demostración

Los pasos para preparar los datos requeridos para la demostración están en la [guía de datos de demostración](docs/Datos_de_demostracion.md). El script se ejecuta cuando la conexión a la base de datos esté lista.

## Cuentas de demostración

La inicialización base del API crea la cuenta de administración:

| Rol | Correo | Contraseña inicial |
|---|---|---|
| Administrador | `admin@citas.com` | `Admin12345` |
| Personal de demostración | `ana.vargas@sublimebeaute.test` | `SublimeDemo123` |
| Personal de demostración | `valeria.rojas@sublimebeaute.test` | `SublimeDemo123` |
| Personal de demostración | `camila.jimenez@sublimebeaute.test` | `SublimeDemo123` |
| Cuenta de empleado para probar creación de perfil | `sofia.mora@sublimebeaute.test` | `SublimeDemo123` |
| Cliente de demostración | `mariana.mendez@sublimebeaute.test` | `SublimeDemo123` |
| Cliente de demostración | `isabella.vega@sublimebeaute.test` | `SublimeDemo123` |

Las cuentas de empleados y clientes se crean al ejecutar el script de datos de demostración. La cuenta de Sofía inicia sin perfil de empleado para que el Administrador pueda asociarla desde el formulario de creación. Si una cuenta ya existía, el script conserva su contraseña y la contraseña inicial de la tabla podría no aplicar.

## Notas de solución

- El frontend consume el API suministrado para el curso; no agrega ni modifica endpoints.
- Los permisos dependen del rol que devuelve el API: Administrador, Empleado o Cliente.
- El formulario de citas consulta horarios, restricciones y citas existentes para calcular el costo, la duración y las horas disponibles.
- La conexión local se configura en `api/.env`; no subas credenciales al repositorio.

## Documentación del curso

- [Enunciado del proyecto](docs/Enunciado_Proyecto.md)
- [Desarrollo progresivo del proyecto](docs/Desarrollo_progresivo_del_proyecto_IIIC-2026.md)
