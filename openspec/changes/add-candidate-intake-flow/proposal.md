# Add Candidate Intake Flow (ATS)

## Why
El sistema actual no permite registrar candidatos en el ATS. Se necesita un flujo completo para alta de candidatos con validaciones de datos, carga opcional de CV y reutilizacion de informacion historica para autocompletado basico.

Este cambio habilita una capacidad base del producto para reclutamiento y deja preparada la base para mejoras futuras (autenticacion, politicas avanzadas de seguridad y scanning de archivos).

## Scope
Implementar la funcionalidad "Anadir Candidato" en tres capas, en orden de dependencia:
1. Base de datos
2. Backend
3. Frontend

Incluye:
- Persistencia de candidatos con deduplicacion simple por rechazo.
- Persistencia acumulativa de datos de educacion y experiencia para uso posterior.
- Carga opcional de CV en almacenamiento local.
- Dashboard inicial para reclutador con acceso visible al formulario.
- Autocompletado basico para educacion y experiencia.

No incluye:
- Autenticacion y autorizacion (se difiere a otro change).
- Antivirus/scanning de archivos CV (fase posterior).
- Politicas avanzadas de seguridad y retencion.

## Functional Requirements
### Candidate creation
- Debe existir un acceso visible desde el dashboard de reclutador para "Anadir candidato".
- Debe existir un formulario con: nombre, apellido, correo, telefono, direccion, educacion y experiencia laboral.
- Debe validar campos obligatorios y formato de correo.
- Debe permitir CV opcional en formato PDF o DOCX con limite maximo de 25 MB.
- Debe mostrar confirmacion de alta exitosa.
- Debe mostrar mensajes de error claros ante validaciones fallidas o fallos del servidor.

### Data rules
- `email` debe ser unico globalmente.
- Debe existir deduplicacion por `email` y `telefono` con regla simple: ante duplicado se rechaza el alta.
- Educacion y experiencia deben almacenarse en tablas acumulativas para reutilizacion futura.
- El formulario debe ofrecer autocompletado basico para educacion y experiencia usando datos acumulados.

## Technical Decisions
- Unicidad global de email: confirmada.
- Deduplicacion simple: confirmada (rechazo en backend ante duplicado por email o telefono).
- Education/Experience: tablas acumulativas y reutilizables.
- Almacenamiento de CV: filesystem local.
- CV obligatorio: no, es opcional.
- Limite de archivo CV: 25 MB.
- Autenticacion: fuera de alcance en este cambio.
- Antivirus/scanning: fuera de alcance en este cambio.
- Dashboard de reclutador: se implementa en este cambio.
- UX: interfaz intuitiva y agradable, con estados base de carga, error y exito.

## Initial Security Policy (simple)
- Validar extension, tipo y tamano del archivo antes de persistir.
- Renombrar archivos para evitar colisiones y reducir riesgo de path traversal.
- No exponer rutas internas del filesystem en respuestas publicas.
- Estandarizar mensajes de error sin filtrar informacion sensible.
- Regla inicial de retencion: el CV permanece asociado al candidato hasta borrado manual del candidato; al borrar candidato se elimina su archivo local asociado.

## Delivery Plan (ordered)
### Ticket 1 - Base de datos
- Crear modelo `Candidate` con restricciones de unicidad para soportar deduplicacion simple.
- Crear tablas para catalogos acumulativos de educacion y experiencia.
- Definir relaciones entre candidato y entradas de educacion/experiencia.
- Definir campos de metadatos de CV (ruta local, nombre original, tipo, tamano).
- Generar y validar migracion Prisma en PostgreSQL.

### Ticket 2 - Backend
- Implementar `POST /candidates` con validacion y regla de rechazo por duplicado.
- Implementar endpoints de sugerencias para autocompletado basico de educacion/experiencia.
- Implementar soporte `multipart/form-data` para CV opcional.
- Validar CV (pdf/docx, max 25 MB) y persistir archivo en local.
- Estandarizar respuestas de exito/error para consumo frontend.
- Agregar pruebas de integracion para flujo exitoso, duplicados y validaciones.

### Ticket 3 - Frontend
- Implementar dashboard base de reclutador con CTA visible para alta de candidato.
- Construir formulario de alta con UX clara e intuitiva.
- Integrar validaciones de cliente y envio al backend.
- Integrar carga opcional de CV.
- Integrar autocompletado basico con datos acumulados.
- Implementar estados de carga, exito y error.

## Risks and Open Questions
- Definir normalizacion exacta de telefono para que la deduplicacion sea consistente.
- Definir estrategia para evitar duplicados semanticos en catalogos (ej. variaciones de texto).
- Definir limite de alcance UX para "interfaz agradable" sin introducir rediseno amplio.
- Confirmar si se necesita endpoint de borrado de candidato en este mismo change o se difiere.
