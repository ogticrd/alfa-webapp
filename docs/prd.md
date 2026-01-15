# Product Requirements Document (PRD)
## ALFA – Portal Web Mobile-First para Reportes de Incidencias

**ID:** PRD-ALFA-01  
**Versión:** MVP – Fase 1 (1.0.0)  
**Estado:** Draft para desarrollo  
**Fecha:** 14 de enero de 2026  

---

## 1. Visión del Producto

ALFA es un portal web público, mobile-first, que permite a ciudadanos reportar incidencias relacionadas con animales (maltrato, abandono, otros), garantizando:

- Facilidad de uso desde el móvil
- Protección de datos personales
- Transparencia pública del estado de los casos
- Reducción de carga operativa para LASO

No es una app nativa. El foco es **acceso inmediato, bajo esfuerzo y alta trazabilidad**.

---

## 2. Problema a Resolver

Actualmente los reportes se reciben por canales dispersos (redes, llamadas, mensajes), lo que genera:

- Información incompleta o inconsistente
- Imposibilidad de seguimiento estructurado
- Baja transparencia hacia la ciudadanía
- Sobrecarga manual del equipo operativo

---

## 3. Objetivos del Producto

### Objetivos primarios
- Permitir reportar una incidencia completa en ≤ 5 minutos desde el móvil
- Garantizar trazabilidad mediante un ID único
- Exponer información pública anonimizando datos sensibles

### Objetivos secundarios
- Reducir reprocesos y validaciones manuales
- Generar estadísticas públicas confiables
- Establecer una base escalable para futuras fases

---

## 4. Métricas de Éxito (KPIs)

| Métrica | Objetivo | Medición |
|------|--------|--------|
| Tasa de envío del formulario | ≥ 40% | Analytics |
| Reportes con ubicación válida | ≥ 90% | DB |
| Tiempo medio de llenado | ≤ 5 min | Frontend |
| Entrega email confirmación | ≥ 95% | Logs |
| Actualización pública tras cambio de estado | ≤ 2 min | Backend |
| Reportes aprobados en ≤ 48h | SLA por definir | Backoffice |

---

## 5. Usuarios y Necesidades

### 5.1 Ciudadano reportante
**Necesidades**
- Flujo claro y corto
- Confirmación inmediata
- Privacidad garantizada

**Miedos**
- Exposición pública
- Uso indebido de datos

---

### 5.2 Admin LASO
**Necesidades**
- Bandeja ordenada
- Cambio rápido de estados
- Historial claro

**Dolores**
- Spam
- Evidencia insuficiente
- Carga operativa

---

## 6. Alcance del MVP

### Incluido
- Portal público (landing, reportes, incidencias, directorios)
- Backoffice básico LASO
- Notificaciones email / WhatsApp (opt-in)
- Estadísticas públicas

### Excluido
- App nativa
- Login ciudadano
- Chat
- Integraciones institucionales
- Automatización con IA avanzada

---

## 7. User Journey – Reporte de Incidencia

1. Usuario entra a landing
2. CTA “Reportar incidencia”
3. Wizard 5 pasos:
   1. Tipo de reporte
   2. Detalles + evidencia
   3. Ubicación
   4. Contacto + consentimiento
   5. Resumen y envío
4. Confirmación con ID
5. Publicación pública (anonimizada)

**Edge cases**
- Abandono del flujo
- Falla de red
- Evidencia corrupta
- Ubicación no detectada

---

## 8. Estados del Sistema

### Estado técnico
- no_iniciado
- enviado
- recibido
- fallido (con submotivo)

### Aprobación
- pendiente
- aprobado
- rechazado

### Estado operativo
- en_proceso
- concluido
- no_concluido

### Estado público
- recibido (pendiente)
- en_proceso / concluido / no_concluido (aprobado)
- oculto (rechazado)

---

## 9. Requisitos Funcionales (FR)

Cada FR debe cumplir criterios de aceptación.

### FR-02 Reportar incidencia
**Criterios de aceptación**
- Campos obligatorios validados
- No se permite submit sin ubicación
- Evidencia opcional pero recomendada
- Consentimiento obligatorio si hay datos personales
- Confirmación visible con ID copiable

---

## 10. Requisitos No Funcionales (NFR)

- Mobile-first (Core Web Vitals)
- Soporte red inestable
- Protección anti-spam
- Logs y métricas
- Accesibilidad WCAG básica

---

## 11. Privacidad y Cumplimiento

- Datos personales **no visibles públicamente**
- Evidencia solo accesible a admins
- Consentimiento explícito
- Retención de datos por política definida
- Anonimización en backend antes de exposición pública

---

## 12. Supuestos y Riesgos

**Supuestos**
- Usuarios mayormente móviles
- Baja alfabetización digital

**Riesgos**
- Abuso del sistema
- Riesgos legales por datos sensibles
- Sobrecarga operativa inicial

---

## 13. Roadmap de Evolución (alto nivel)

- Fase 2: login ciudadano, “mis reportes”
- Fase 3: app móvil
- Fase 4: IA para triaje

---

## 14. Dependencias

- Email transaccional
- WhatsApp Business
- Mapas / geolocalización
- Almacenamiento de archivos

---

## 15. Fuentes y Referencias

- CU-ALFA-01
- Figma UI/UX
- MIRO – levantamientos

