# 02 — Arquitectura de despliegue

## Topología

```
                        Internet (ciudadanos + admins LASO)
                                      │
                                HTTPS :443
                                      │
                        ┌─────────────▼─────────────┐
                        │   Reverse proxy / TLS     │
                        │   (Nginx / Caddy /        │
                        │    Load Balancer cloud)   │
                        └──────┬──────────┬─────────┘
                               │          │
              alfa.dominio     │          │  api.alfa.dominio  (o /api)
             admin.alfa.dominio│          │
                    ┌──────────▼───┐  ┌───▼──────────────┐
                    │  Next.js 16.2 │  │  NestJS 11.1     │
                    │  Portal PWA + │  │  API Backend     │
                    │  Backoffice   │  │  (puerto 3001    │
                    │  (puerto 3000 │  │   interno)       │
                    │   interno)    │  └───┬───────┬──────┘
                    └───────────────┘      │       │
                                           │       │
                          ┌────────────────▼──┐  ┌─▼──────────────────┐
                          │  PostgreSQL 16+   │  │  Object Storage    │
                          │  (5432, solo red  │  │  (S3-compatible)   │
                          │   interna)        │  │  Evidencias:       │
                          └───────────────────┘  │  ACCESO PRIVADO    │
                                                 └────────────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    │ (salientes, asíncronos, con reintentos)     │
              ┌─────▼─────┐  ┌─────────────▼──┐  ┌───────────────▼─┐
              │ Email     │  │ WhatsApp        │  │ Validación      │
              │ transacc. │  │ Business API    │  │ cédula (opc.)   │
              └───────────┘  └────────────────┘  └─────────────────┘
```

## Componentes y puertos

| Componente | Puerto | Exposición | Notas |
|---|---|---|---|
| Reverse proxy (TLS) | 80 → redirige a 443; 443 | Pública | Único punto de entrada. HTTP debe redirigir a HTTPS. |
| Next.js (portal + backoffice) | 3000 | Solo red interna | Servido detrás del proxy. |
| NestJS (API) | 3001 | Solo red interna | Servido detrás del proxy bajo `api.` o ruta `/api`. |
| PostgreSQL | 5432 | Solo red interna | **Nunca** expuesto a Internet. |
| Object storage | 443 (del proveedor) | Bucket **privado** | Acceso solo mediante credenciales del backend; URLs firmadas para el backoffice. |
| Redis (opcional, recomendado) | 6379 | Solo red interna | Cola de notificaciones con reintentos y rate limiting distribuido. **[SUPUESTO]** |

## Dominios y certificados

| Dominio (ejemplo) | Uso |
|---|---|
| `alfa.<dominio-cliente>` | Portal público ciudadano (PWA) |
| `admin.alfa.<dominio-cliente>` | Backoffice LASO (puede restringirse por IP/VPN — ver documento 07) |
| `api.alfa.<dominio-cliente>` | API backend (alternativa: misma raíz bajo `/api`) |

- Certificados TLS válidos para los tres hosts (wildcard o SAN). Let's Encrypt con renovación automática es suficiente. **[SUPUESTO]**
- **HTTPS es un requisito técnico obligatorio**, no solo de seguridad: los service workers de la PWA, la geolocalización del navegador (paso 3 del wizard) y la cámara para captura de evidencia solo funcionan bajo HTTPS.

## Flujos principales y sus implicaciones de red

1. **Ciudadano crea reporte:** navegador → proxy → Next.js → API NestJS → PostgreSQL (transaccional) + object storage (evidencia). Respuesta síncrona con el ID del reporte. **La creación del reporte no espera a ningún servicio externo.**
2. **Notificaciones (email/WhatsApp):** la API encola el envío y lo procesa de forma asíncrona con reintentos. Si el proveedor externo falla, el reporte ya quedó creado y el fallo queda registrado (requisito SR-04). Requiere salida HTTPS del servidor de aplicación hacia los proveedores.
3. **Listado público y estadísticas:** lecturas anonimizadas desde PostgreSQL, cacheables. El cambio de estado por un admin debe reflejarse en el listado/estadísticas en ≤ 2 minutos (invalidez de caché o revalidación con ese límite).
4. **Backoffice:** admin autenticado → detalle completo del reporte (incluye PII y evidencia vía URLs firmadas de corta duración). Toda acción de aprobación/cambio de estado escribe en la bitácora de auditoría.
5. **Mapas (paso 3 del wizard):** el navegador del ciudadano consume tiles/geocoding de un proveedor de mapas (ver documento 06). Si se opta por un proveedor externo, es tráfico del cliente, no del servidor.

## Modalidades de despliegue aceptables

El producto no exige un proveedor cloud específico. Cualquiera de estas topologías es válida **[SUPUESTO]**:

| Opción | Descripción | Cuándo conviene |
|---|---|---|
| **A. VPS/VM única + contenedores** | Docker Compose con proxy, Next.js, NestJS, PostgreSQL y Redis en una VM (4 vCPU / 8 GB). Object storage externo. | Arranque rápido, menor costo. Suficiente para el MVP con la disponibilidad objetivo (99%). |
| **B. VM de aplicación + base de datos gestionada** | Aplicaciones en VM/contenedores; PostgreSQL gestionado (RDS, Cloud SQL, etc.) con respaldos automáticos. | Recomendada si el cliente ya opera cloud. Reduce carga de operación de BD. |
| **C. PaaS/Kubernetes** | Contenedores en la plataforma de orquestación existente del cliente. | Solo si el cliente ya la opera; no la exige el producto. |

En cualquier modalidad deben cumplirse: base de datos fuera del alcance público, bucket de evidencias privado, HTTPS extremo a extremo y la asincronía de notificaciones descrita arriba.

## Entornos

| Entorno | Propósito | Dimensionamiento |
|---|---|---|
| **Producción** | Operación real | Ver documento 03 |
| **Staging** | Validación previa a cada despliegue, pruebas de integración con proveedores (modo sandbox) | Puede ser una réplica reducida (2 vCPU / 4 GB, BD pequeña) |

Un entorno de staging es **fuertemente recomendado**: el producto tiene despliegue continuo (iteración rápida es parte de la estrategia), y staging es donde se validan migraciones de BD y cambios de la máquina de estados antes de tocar producción.
