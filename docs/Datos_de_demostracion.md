# Datos de demostración

El proyecto necesita datos suficientes para mostrar las funciones durante la defensa. Este script agrega los registros de ejemplo usando el cliente Prisma y la conexión que ya están configurados en el API. No cambia rutas, controladores, servicios, modelos ni migraciones del API.

## Requisitos previos

- MySQL debe estar encendido y configurado en `api/.env`.
- La base de datos debe estar creada y contar con las migraciones y los catálogos iniciales del API.
- Las dependencias del API deben estar instaladas.

## Ejecución

Desde la raíz del repositorio:

```powershell
Set-Location api
npx tsx ../scripts/seed-demo-data.mts
```

El script prepara 3 perfiles de empleados, una cuenta adicional con rol Empleado sin perfil asociado para probar la creación desde la interfaz, 2 clientes, 9 servicios, 8 servicios adicionales, horarios para los 7 días, 8 restricciones de ejemplo y 13 citas: 4 pendientes, 4 confirmadas, 3 finalizadas y 2 canceladas. Las restricciones incluyen 2 generales, 3 específicas de empleados, 2 parciales por horas y 1 de día completo. Las fechas se calculan con relación al día de ejecución para mantener citas futuras y pasadas útiles para la demostración.

Las cuentas de ejemplo usan la contraseña `SublimeDemo123`. Se puede definir otra con la variable `DEMO_PASSWORD` antes de ejecutar el script. Los correos terminan en `sublimebeaute.test` y están reservados para pruebas.

El script es repetible: reutiliza las cuentas y catálogos de ejemplo que ya existen, conserva las contraseñas de las cuentas que ya fueron creadas, actualiza las asignaciones de servicios de sus empleados de demostración y refresca únicamente las restricciones y citas marcadas como datos de demostración. No elimina registros ni desasocia una cuenta que ya se vinculó a un empleado.

La cuenta disponible para la prueba de creación es `sofia.mora@sublimebeaute.test`. En el formulario de empleados, el Administrador puede seleccionarla y crear su perfil con una especialidad, un código único y al menos tres servicios. Si ya fue asociada, el script lo informa y conserva el perfil.
