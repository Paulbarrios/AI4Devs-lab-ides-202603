## 1. Base de datos (Prisma + PostgreSQL)

- [x] 1.1 Diseñar el modelo `Candidate` con campos obligatorios y opcionales del formulario.
- [x] 1.2 Definir unicidad global de `email` y regla de deduplicación por `telefono`.
- [x] 1.3 Crear tablas acumulativas para educación y experiencia (catálogos reutilizables).
- [x] 1.4 Definir relaciones entre `Candidate` y catálogos de educación/experiencia para soportar autocompletado.
- [x] 1.5 Añadir metadatos de CV en base de datos (nombre original, tipo MIME, tamaño, ruta local).
- [x] 1.6 Crear y ejecutar migración Prisma en entorno local.
- [x] 1.7 Regenerar cliente Prisma y verificar que no hay errores de esquema.
- [x] 1.8 Verificar en PostgreSQL que tablas, índices y restricciones quedaron aplicados.

## 2. Backend (API de candidatos + carga de archivos)

- [x] 2.1 Definir contrato de `POST /candidates` (payload, respuestas y códigos HTTP).
- [x] 2.2 Implementar validaciones de entrada (requeridos, formato de email, consistencia de teléfono).
- [x] 2.3 Implementar deduplicación simple por rechazo ante `email` o `telefono` ya existentes.
- [x] 2.4 Implementar carga opcional de CV con `multipart/form-data`.
- [x] 2.5 Validar CV por tipo/extensión permitida (`pdf`, `docx`) y tamaño máximo de 25 MB.
- [x] 2.6 Persistir CV en filesystem local con nombre seguro y registrar metadatos en DB.
- [x] 2.7 Implementar endpoints de sugerencias para autocompletado básico de educación/experiencia.
- [x] 2.8 Estandarizar respuestas de error sin exponer información sensible.
- [x] 2.9 Aplicar política simple de retención: borrar archivo local al borrar candidato.
- [x] 2.10 Crear pruebas de integración para: alta exitosa, duplicado, validación fallida y error de archivo.
- [x] 2.11 Verificar localmente el backend ejecutando pruebas y prueba manual del endpoint.

## 3. Frontend (dashboard reclutador + alta de candidato)

- [x] 3.1 Implementar dashboard base de reclutador con acceso visible a “Añadir candidato”.
- [x] 3.2 Crear pantalla/formulario de alta con campos requeridos por negocio.
- [x] 3.3 Implementar validaciones de cliente (requeridos, email, archivo permitido y tamaño).
- [x] 3.4 Integrar envío del formulario al backend usando `multipart/form-data`.
- [x] 3.5 Integrar carga opcional de CV y manejo de errores de archivo.
- [x] 3.6 Implementar autocompletado básico de educación y experiencia consumiendo sugerencias del backend.
- [x] 3.7 Implementar estados de carga, éxito y error con mensajes claros para el reclutador.
- [x] 3.8 Ajustar interfaz para experiencia intuitiva y agradable en desktop y responsive básico.
- [x] 3.9 Verificar accesibilidad básica (labels, foco, navegación por teclado, mensajes de error legibles).
- [x] 3.10 Crear/actualizar pruebas de interfaz del flujo de alta de candidato.
- [x] 3.11 Verificar localmente flujo end-to-end con backend y base de datos en ejecución.
