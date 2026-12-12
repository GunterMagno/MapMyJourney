# Mejoras Frontend MapMyJourney - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mejorar el funcionamiento completo del frontend de MapMyJourney: que TripStore cargue detalles reales de viajes, el dashboard se integre con los stores, el itinerario y gastos se persistan en localStorage, y la app sea usable en móvil.

**Architecture:** Frontend Angular 21 standalone con Signals, localStorage persistence vía LocalApiService/DataPersistenceService. Cada tarea toca componentes o stores específicos con interfaces bien definidas.

**Tech Stack:** Angular 21, TypeScript, SCSS, RxJS, localStorage.

**Spec:** docs/design/DOCUMENTACION.md, DEPLOY_GRATUITO.md, análisis de código fuente realizado en esta sesión.

## Global Constraints

- No usar Docker (el usuario no puede instalar WSL/Docker)
- Rama de trabajo: `develop`. `main` se mantiene intacta hasta aprobación del usuario.
- Colores originales restaurados (antes del estilo ochentero-pastel)
- Teléfono quitado del registro
- Persistencia local (localStorage) implementada y funcionando
- Backend se arranca por separado con Java 21 + Maven (permisodo por el usuario)

## Review Focus

1. TripStore.loadTripDetail construye TripDetail con participants y expenses vacíos — debería cargar datos reales de gastos e itinerario del viaje
2. Dashboard component usa .items (ya corregido) pero necesita verificar que los widgets funcionen con datos locales
3. Itinerary page guarda en ItineraryStore (memoria) pero no persiste en localStorage al navegar
4. Expenses component usa ExpenseStore pero tripDetail puede ser null al cargar gastos
5. Responsive móvil: sidebar off-canvas y hamburguesa necesitan verificación en 375px/768px

---
### Task 1: TripStore carga detalles reales del viaje

**Files:**
- Modify: `frontend/src/app/core/store/trip.store.ts`

**Interfaces:**
- Consumes: `tripService.getTripById(id)` → `Observable<Trip>`, `expenseService.getExpensesByTrip(tripId)` → paginated expenses, `localApiService.getItinerary(tripId)` → `ItineraryDay[]`
- Produces: `tripDetail` signal con `TripDetail` completo (participants, expenses, itinerary)

- [ ] **Step 1: Modificar loadTripDetail para cargar datos completos**

```typescript
// En trip.store.ts, loadTripDetail debe:
// 1. Llamar getTripById para datos base del viaje
// 2. Llamar getExpensesByTrip para gastos del viaje
// 3. Llamar getItinerary para itinerario del viaje
// 4. Construir TripDetail con participantes, gastos e itinerario
```

- [ ] **Step 2: Verificar que TripDetail se construye correctamente**

Run: Abrir `http://localhost:4200/trips/<id>` en navegador y verificar que el detalle muestra gastos e itinerario sin errores de consola.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/core/store/trip.store.ts
git commit -m "feat: TripStore carga detalles reales del viaje (gastos, itinerario, participantes)"
```

---
### Task 2: Dashboard se integra con stores y datos locales

**Files:**
- Modify: `frontend/src/app/features/trips/pages/dashboard/dashboard.component.ts`
- Modify: `frontend/src/app/features/trips/pages/dashboard/dashboard.component.html`

**Interfaces:**
- Consumes: `TripStore.trips`, `ExpenseStore.expenses`, `ItineraryStore.days`
- Produces: DashboardData con itinerario, gastos, documentos, encuestas

- [ ] **Step 1: Revisar y corregir buildDashboardData para usar tipos corregidos**

Verificar que `expense.payer.name` y `expense.date` se usen correctamente (ya corregido, verificar).

- [ ] **Step 2: Verificar que los widgets (itinerary, expenses, documents, polls) rendericen sin errores**

Run: Abrir `http://localhost:4200/trips/<id>/dashboard` y verificar que no hay errores de consola.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/features/trips/pages/dashboard/
git commit -m "fix: dashboard se integra con stores y datos locales"
```

---
### Task 3: Persistir itinerario en localStorage

**Files:**
- Modify: `frontend/src/app/features/trips/pages/itinerary/itinerary-page.component.ts`
- Modify: `frontend/src/app/core/store/itinerary.store.ts` (agregar carga/guardado desde persistence)

**Interfaces:**
- Consumes: `localApiService.saveItinerary(tripId, days)`, `localApiService.getItinerary(tripId)`
- Produce: ItineraryStore carga días desde localStorage al iniciar y guarda al cambiar

- [ ] **Step 1: Agregar métodos load/save a ItineraryStore usando persistence**

- [ ] **Step 2: ItineraryPage carga días desde localStorage en ngOnInit y guarda al agregar/eliminar actividades**

Run: Crear un viaje, agregar actividades al itinerario, cerrar el navegador, volver a abrir y verificar que las actividades persisten.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/core/store/itinerary.store.ts frontend/src/app/features/trips/pages/itinerary/
git commit -m "feat: itinerario se persiste en localStorage"
```

---
### Task 4: Verificar y arreglar responsive móvil

**Files:**
- Modify: `frontend/src/app/components/layout/sidebar/sidebar.scss`
- Modify: `frontend/src/app/components/layout/header/header.scss`
- Modify: `frontend/src/app/features/trips/components/trip-layout/trip-layout.scss`

**Interfaces:**
- Consumes: nada (estilos CSS)
- Produce: App usable en 320px, 375px, 768px, 1024px

- [ ] **Step 1: Verificar menú hamburguesa en móvil (<768px)**

Run: Abrir DevTools Device Toolbar en 375px, verificar que el sidebar se oculta y aparece el botón hamburguesa.

- [ ] **Step 2: Verificar sidebar off-canvas en móvil**

Run: Clic en hamburguesa, verificar que el sidebar desliza desde izquierda y el backdrop aparece.

- [ ] **Step 3: Arreglar cualquier problema de layout en móvil**

- [ ] **Step 4: Commit**

```bash
git add frontend/src/app/components/layout/ frontend/src/app/features/trips/components/trip-layout/
git commit -m "fix: responsive móvil - sidebar off-canvas y hamburguesa"
```

---
### Task 5: Conectar frontend con backend real (cuando el usuario arranque Java+Maven)

**Files:**
- Modify: `frontend/src/environments/environment.ts` (verificar apiUrl)
- Modify: `frontend/src/app/services/auth.service.ts` (verificar fallback a localStorage si backend no disponible)

**Interfaces:**
- Consumes: Backend en `http://localhost:8080/api`
- Produce: App funciona con backend real o localStorage como fallback

- [ ] **Step 1: Verificar que environment.apiUrl apunte a http://localhost:8080/api**

- [ ] **Step 2: Cuando el usuario arranque el backend, verificar que login/register/createTrip funcionen contra la API real**

Run: El usuario arranca backend con `./mvnw spring-boot:run` y se prueba end-to-end.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/environments/ frontend/src/app/services/
git commit -m "feat: conectar frontend con backend real (fallback a localStorage)"
```

---

**Plan complete and saved to `docs/superpowers/plans/2026-12-12-mejoras-frontend-mapmyjourney.md`.**

Tareas son independientes entre sí (cada una toca archivos distintos). Recomiendo **Native execution** (yo implemento todo en esta sesión) porque las tareas son pequeñas y están bien definidas, con interfaces claras entre ellas. ¿Quieres que proceda con la ejecución ahora?