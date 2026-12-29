# Plan de Mejoras - MapMyJourney

## Rama: feature/app-improvements

### Backend (Java Spring Boot 3.5.6)

| # | Tarea | Descripción | Prioridad |
|---|-------|-------------|-----------|
| B1 | Agregar controlador de Documentos | Endpoints CRUD para documentos de viaje (subida, descarga, listado) | Alta |
| B2 | Agregar controlador de Votaciones/Polls | Endpoints para crear, votar, ver resultados de encuestas | Alta |
| B3 | Agregar controlador de Chat | Endpoints para mensajes de chat del viaje | Alta |
| B4 | Agregar controlador de Compartir/Share | Endpoints para generar códigos de invitación, unir viaje por código | Media |
| B5 | Soporte para subida de archivos | MultipartFile para recibos, documentos, fotos | Alta |
| B6 | Paginación adecuada | Usar Page<T> en lugar de List<T> con Pageable | Alta |
| B7 | Spring Boot Actuator | Health checks, métricas, info para producción | Media |
| B8 | Configuración de producción | application-prod.properties, perfiles, base de datos PostgreSQL | Alta |
| B9 | Tests unitarios y de integración | JUnit 5 + MockMvc para todos los controladores | Media |
| B10 | Documentación Swagger mejorada | Más ejemplos, respuestas de error documentadas | Media |

### Frontend (Angular 19+)

| # | Tarea | Descripción | Prioridad |
|---|-------|-------------|-----------|
| F1 | Diseño responsive móvil-first | Breakpoints, menú hamburguesa, tarjetas apilables | Alta |
| F2 | PWA (Progressive Web App) | Service worker, manifest, instalable, offline | Alta |
| F3 | Estados de carga y esqueletos | Skeleton screens para dashboard, lista de viajes | Alta |
| F4 | Notificaciones toast mejoradas | Auto-dismiss, acción de deshacer, prioridad visual | Media |
| F5 | Validación de formularios mejorada | Mensajes inline, validación en tiempo real | Alta |
| F6 | Dark mode mejorado | Toggle persistente, transiciones suaves | Media |
| F7 | Accesibilidad (a11y) | ARIA labels, navegación por teclado, contraste | Alta |
| F8 | Optimización de rendimiento | Lazy loading, code splitting, imágenes optimizadas | Alta |
| F9 | Chat en tiempo real | WebSocket o polling para mensajes del viaje | Alta |
| F10 | Exportación | PDF, CSV para gastos e itinerario | Media |
| F11 | Estilos de impresión | CSS @media print para itinerarios y gastos | Baja |
| F12 | Manejo de errores UI | Páginas de error personalizadas, reintentos | Media |

### DevOps / Infraestructura

| # | Tarea | Descripción | Prioridad |
|---|-------|-------------|-----------|
| D1 | Docker Compose completo | Backend + Frontend + PostgreSQL + Redis | Media |
| D2 | CI/CD básico | GitHub Actions para build y test | Media |
| D3 | Variables de entorno | .env.example para desarrollo y producción | Media |
