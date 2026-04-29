# 1
Lee el README.md de este proyecto y genera un openspec/config.yaml con la configuración inicial: nombre del proyecto, descripción, módulos/componentes principales, stack tecnológico y convenciones que detectes. 

# 2
/opsx:explore

Quiero convertir la siguiente historia de usuario en una planificación técnica para OpenSpec.

Historia de usuario:
Añadir Candidato al Sistema
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

Criterios de Aceptación:

Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.

Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.

Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.

Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.

Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.

Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.

Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.

Notas:

La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.

Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.

Tareas Técnicas:

Implementar la interfaz de usuario para el formulario de añadir candidato.

Desarrollar el backend necesario para procesar la información ingresada en el formulario.

Asegurar la seguridad y privacidad de los datos del candidato.

Objetivo:
Generar una propuesta de implementación organizada en 3 tickets técnicos obligatorios, aplicados en el orden necesario:

1. Base de datos
2. Backend
3. Frontend

Cada ticket debe incluir:
- Objetivo técnico
- Alcance
- Dependencias previas
- Lista de tareas concretas
- Criterios de aceptación técnicos
- Riesgos o decisiones pendientes

Reglas:
- No implementar código todavía.
- Primero analizar el proyecto actual, sus specs existentes y convenciones.
- Asegurar que las tareas estén ordenadas por dependencia real.
- Si falta información, dejar preguntas abiertas.
- El resultado debe servir para crear/actualizar `tasks.md` dentro del change de OpenSpec.
- Mantener los tickets pequeños, accionables y verificables.

Formato esperado:

## Ticket 1: Base de datos
### Objetivo
...
### Tareas
- [ ] ...
- [ ] ...
### Criterios de aceptación
- ...

## Ticket 2: Backend
...

## Ticket 3: Frontend
...

# 3
/opsx:propose

# 4
/opsx-apply add-candidate-intake-flow