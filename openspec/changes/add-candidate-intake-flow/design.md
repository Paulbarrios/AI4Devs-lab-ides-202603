## Context

El estado actual del proyecto tiene una base tecnica minima:
- Backend Express con endpoint basico y Prisma conectado a PostgreSQL.
- Frontend Create React App sin dashboard de reclutador ni formularios de negocio.
- Esquema Prisma inicial sin entidades de candidatos.

Este cambio cruza base de datos, backend y frontend para habilitar el alta de candidatos con archivo CV opcional y autocompletado basico en educacion/experiencia. La implementacion debe mantener simplicidad operativa para esta primera iteracion y respetar el orden de dependencias (DB -> API -> UI).

Restricciones clave acordadas:
- `email` unico globalmente.
- Deduplicacion simple por rechazo cuando exista `email` o `telefono`.
- CV opcional en filesystem local con maximo 25 MB y tipos PDF/DOCX.
- Sin autenticacion/autorizacion en este cambio.
- Sin scanning antivirus en este cambio.

## Goals / Non-Goals

**Goals:**
- Habilitar alta de candidato desde una interfaz de reclutador con feedback claro.
- Persistir candidatos y metadatos de CV con reglas de validacion y deduplicacion.
- Acumular datos de educacion/experiencia en tablas reutilizables para autocompletado.
- Entregar una base funcional verificable localmente con pruebas de API y flujo UI.

**Non-Goals:**
- Implementar autenticacion/autorizacion de usuarios.
- Implementar scanning antivirus o DLP de archivos adjuntos.
- Implementar politicas avanzadas de retencion o cifrado en reposo.
- Resolver matching semantico complejo para catalogos (solo version basica).

## Decisions

### 1) Modelo de datos separado para catalogos acumulativos
Se crean entidades de catalogo para educacion y experiencia, separadas del candidato, para permitir:
- reutilizacion de entradas existentes,
- sugerencias/autocompletado por texto,
- evolucion futura (normalizacion y analitica).

**Alternativas consideradas:**
- Guardar educacion/experiencia como texto libre en `Candidate`: mas simple, pero impide reutilizacion efectiva.
- Guardar como JSON embebido: flexible, pero complica deduplicacion y consultas para sugerencias.

### 2) Deduplicacion por rechazo en capa backend
La regla de negocio se implementa de forma simple: si existe coincidencia por email o telefono, la creacion se rechaza con error de conflicto.

**Alternativas consideradas:**
- Merge/actualizacion automatica: aumenta complejidad y riesgo de corrupcion de datos.
- Deduplicacion asincrona posterior: no evita duplicados al momento de alta.

### 3) CV en filesystem local con metadatos en DB
El archivo se guarda en disco local y la base de datos conserva metadatos (ruta interna, nombre original, mime, tamano).

**Alternativas consideradas:**
- Guardar binario en DB: simplifica despliegue inicial pero penaliza almacenamiento/consultas.
- S3-like externo: recomendable a futuro, pero fuera de alcance actual.

### 4) API con validaciones sincronas y contrato estable
Se define `POST /candidates` para alta y endpoints de sugerencias para autocompletado basico. La API debe responder errores estructurados para consumo consistente del frontend.

**Alternativas consideradas:**
- Un unico endpoint multiproposito: mas rapido al inicio, menor claridad y mantenibilidad.

### 5) Dashboard reclutador minimo en frontend
Se implementa una vista base de dashboard con CTA visible para alta, formulario intuitivo, estados de carga/error/exito y autocompletado basico.

**Alternativas consideradas:**
- Integrar formulario directamente en `App.tsx` sin dashboard: reduce tiempo, pero no cumple el criterio de acceso desde dashboard.

## Risks / Trade-offs

- [Normalizacion de telefono inconsistente] -> Definir una funcion unica de normalizacion antes de comparar/guardar.
- [Duplicados semanticos en catalogos] -> Implementar deduplicacion basica por comparacion case-insensitive y limpieza de espacios.
- [Crecimiento de archivos en disco local] -> Definir estructura de directorios por fecha y politica de limpieza al borrar candidato.
- [Sin autenticacion en endpoints] -> Limitar despliegue a entorno controlado hasta introducir auth en cambio posterior.
- [Sin scanning antivirus] -> Restringir tipos/tamanos de archivo y priorizar implementacion de scanning en siguiente iteracion.

## Migration Plan

1. Aplicar cambios de Prisma en rama de trabajo.
2. Ejecutar migracion en entorno local contra PostgreSQL.
3. Verificar integridad de tablas, indices y constraints de unicidad.
4. Desplegar backend con endpoints nuevos y validaciones.
5. Desplegar frontend con dashboard y formulario de alta.
6. Ejecutar pruebas de integracion backend y flujo UI.

Rollback:
- Revertir despliegue frontend/backend al commit previo.
- Ejecutar rollback de migracion segun estrategia Prisma (reset local en desarrollo o migracion correctiva en entornos persistentes).
- Limpiar archivos CV locales creados durante pruebas si aplica.

## Open Questions

- Definir expresion exacta de validacion de telefono y criterio de formato canonico.
- Confirmar si el borrado de candidato (y su archivo CV) entra en este change o en uno posterior.
- Definir umbral minimo de calidad UX para considerar completada la interfaz "agradable".
