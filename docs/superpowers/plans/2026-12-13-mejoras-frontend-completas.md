# Mejoras Frontend MapMyJourney - Plan Completo

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar todas las mejoras y correcciones solicitadas al frontend de MapMyJourney: quitar modo oscuro, mejorar diseño/accesibilidad, compartir viajes, invitaciones de líder, votaciones, documentos offline, chat, scroll suave en header, corregir bugs de dashboard, fechas restringidas en gastos, scroll de días en itinerario, tarjetas de viaje, botón crear viaje en perfil, botón configuración sidebar, y más.

**Architecture:** Frontend Angular 21 standalone con Signals, localStorage persistence vía DataPersistenceService/LocalApiService. Cada tarea toca componentes o stores específicos.

**Tech Stack:** Angular 21, TypeScript, SCSS, RxJS, localStorage, Leaflet (mapas web), Socket.io o similar (chat).

**Spec:** Solicitud directa del usuario (lista de mejoras y correcciones).

## Global Constraints

- No usar Docker (el usuario no puede instalar WSL/Docker)
- Rama de trabajo: `develop`. `main` se mantiene intacta hasta aprobación del usuario.
- Quitar modo oscuro completamente (solo tema claro)
- Todo debe funcionar con localStorage (sin backend requerido)
- Colores originales (antes del estilo ochentero-pastel)
- Teléfono ya quitado del registro
- Backend se arranca por separado con Java 21 + Maven (pendiente)

## Review Focus

1. Componentes con texto demasiado pequeño (accesibilidad)
2. Fechas de gastos restringidas al rango del viaje
3. Solo el líder puede invitar a participantes
4. Compartir viaje funciona y todos ven lo mismo
5. Votaciones implementadas completamente
6. Documentos persisten offline en localStorage
7. Chat implementado y funcional
8. Días del itinerario con scroll horizontal por flechitas/arrastrar
9. Dashboard no se ve vacío al entrar desde otra pestaña
10. Botón crear viaje en perfil funciona
11. Scroll suave en header a secciones
12. Ordenar quitado de trips
13. Tarjetas de viaje con imagen/placeholder válida

---
### Task 1: Quitar modo oscuro completamente

**Files:**
- Modify: `frontend/src/styles/00-settings/_css-variables.scss` (eliminar [data-theme="dark"])
- Modify: `frontend/src/app/services/theme.service.ts` (eliminar lógica de dark mode)
- Modify: `frontend/src/app/components/layout/header/header.html` (quitar botón tema)
- Modify: `frontend/src/app/components/layout/header/header.ts` (quitar toggleTheme)
- Modify: `frontend/src/app/app.ts` (quitar inyección de ThemeService)
- Modify: `frontend/src/app/app.html` (sin cambios necesarios)

**Interfaces:**
- Consumes: nada (tarea inicial)
- Produces: app sin modo oscuro, solo tema claro

- [ ] **Step 1: Eliminar [data-theme="dark"] de _css-variables.scss**

```scss
// Mantener solo variables de tema claro, eliminar bloque [data-theme="dark"] y .dark-mode
```

- [ ] **Step 2: Simplificar ThemeService a solo inicializar tema claro**

- [ ] **Step 3: Quitar botón de tema del header**

- [ ] **Step 4: Quitar ThemeService de app.ts**

- [ ] **Step 5: Verificar compilación Angular y commit**

```bash
git add -A
git commit -m "feat: quitar modo oscuro completamente, solo tema claro"
```

---
### Task 2: Mejorar accesibilidad y tamaño de componentes (texto más grande)

**Files:**
- Modify: `frontend/src/styles/00-settings/_variables.scss` (aumentar tamaños base)
- Modify: `frontend/src/app/components/shared/form-input/form-input.scss` (inputs más grandes)
- Modify: `frontend/src/app/components/shared/button/button.scss` (botones más grandes)
- Modify: `frontend/src/app/components/shared/form-textarea/form-textarea.scss` (textarea más grande)
- Modify: `frontend/src/app/components/shared/form-select/form-select.scss` (select más grande)
- Modify: `frontend/src/app/components/shared/alert/alert.scss` (alertas más legibles)
- Modify: `frontend/src/app/components/shared/notification/notification.scss` (notificaciones más grandes)

**Interfaces:**
- Consumes: variables CSS existentes
- Produce: componentes con tamaños mínimos accesibles (texto base ≥16px, botones ≥44px altura, inputs ≥44px altura)

- [ ] **Step 1: Aumentar --font-size-medium a 18px y --font-size-small a 16px en variables**

- [ ] **Step 2: Asegurar altura mínima 48px en botones y 44px en inputs**

- [ ] **Step 3: Asegurar contraste mínimo 4.5:1 en todos los componentes**

- [ ] **Step 4: Verificar en móvil que los touch targets sean ≥44px**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "fix: mejorar accesibilidad y tamaño de componentes (texto más grande, touch targets)"
```

---
### Task 3: Implementar compartir viaje (todos vean lo mismo)

**Files:**
- Modify: `frontend/src/app/services/trip.service.ts` (agregar shareTrip, getSharedTrip)
- Modify: `frontend/src/app/services/data-persistence.service.ts` (agregar sharedTrips)
- Modify: `frontend/src/app/core/services/local-api.service.ts` (endpoints de compartir)
- Modify: `frontend/src/app/features/trips/pages/share/share.component.ts` (implementar)
- Modify: `frontend/src/app/features/trips/components/trip-layout/trip-layout.html` (botón compartir en sidebar)

**Interfaces:**
- Consumes: tripId, userId
- Produces: código de compartir único, viaje accesible por código, datos sincronizados en localStorage

- [ ] **Step 1: Agregar método shareTrip(tripId) que genera código único**

- [ ] **Step 2: Agregar getSharedTrip(code) que recupera viaje por código**

- [ ] **Step 3: Implementar ShareComponent con input de código y botón "Unirse"**

- [ ] **Step 4: Agregar botón "Compartir" en sidebar del viaje**

- [ ] **Step 5: Verificar que al unirse todos vean los mismos datos (viajes, gastos, itinerario)**

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: implementar compartir viaje con código único, todos ven lo mismo"
```

---
### Task 4: Sistema de invitaciones - solo líder puede invitar

**Files:**
- Modify: `frontend/src/app/services/trip.service.ts` (inviteParticipant, getParticipants, isLeader)
- Modify: `frontend/src/app/services/data-persistence.service.ts` (participants por viaje)
- Modify: `frontend/src/app/core/services/local-api.service.ts` (endpoints de invitación)
- Modify: `frontend/src/app/features/trips/pages/trip-settings/trip-settings.*` (UI de invitaciones)
- Modify: `frontend/src/app/components/layout/sidebar/sidebar.*` (ocultar botón invitar si no es líder)

**Interfaces:**
- Consumes: tripId, leaderId, email invitar
- Produces: lista de participantes, solo líder puede agregar, rol OWNER/PARTICIPANT

- [ ] **Step 1: Agregar rol OWNER al crear viaje (usuario creador es líder)**

- [ ] **Step 2: Implementar inviteParticipant(tripId, email) solo si user es líder**

- [ ] **Step 3: Implementar getParticipants(tripId) para listar quiénes están invitados**

- [ ] **Step 4: UI en trip-settings para invitar por email (sólo visible si es líder)**

- [ ] **Step 5: Ocultar opciones de invitación en sidebar si no es líder**

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: sistema de invitaciones, solo el líder del viaje puede invitar"
```

---
### Task 5: Implementar Votaciones completo

**Files:**
- Create: `frontend/src/app/features/trips/pages/polls/polls.component.ts` (ya existe, completar)
- Create: `frontend/src/app/features/trips/pages/polls/polls.component.html`
- Create: `frontend/src/app/features/trips/pages/polls/polls.component.scss`
- Modify: `frontend/src/app/services/data-persistence.service.ts` (polls por viaje)
- Modify: `frontend/src/app/core/services/local-api.service.ts` (endpoints de polls)
- Modify: `frontend/src/app/features/trips/components/trip-layout/trip-layout.html` (votaciones en sidebar ya existe)

**Interfaces:**
- Consumes: tripId, pregunta, opciones, userId
- Produce: votación con opciones, votar, ver resultados, cerrar votación

- [ ] **Step 1: Implementar PollsComponent con crear votación, agregar opciones, votar**

- [ ] **Step 2: Persistir polls en localStorage via DataPersistenceService**

- [ ] **Step 3: Ver resultados en tiempo real (quién votó qué)**

- [ ] **Step 4: Cerrar votación y ver ganador**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: implementar votaciones completo (crear, votar, ver resultados)"
```

---
### Task 6: Documentos offline (persistir en localStorage)

**Files:**
- Modify: `frontend/src/app/features/trips/pages/documents/documents.component.*`
- Modify: `frontend/src/app/services/data-persistence.service.ts` (documentos por viaje)
- Modify: `frontend/src/app/core/services/local-api.service.ts` (endpoints documentos)

**Interfaces:**
- Consumes: tripId, archivo (nombre, contenido base64 o texto), fecha
- Produce: lista de documentos, subir/descargar, persistir offline

- [ ] **Step 1: Implementar DocumentsComponent con subir documento (nombre + contenido)**

- [ ] **Step 2: Persistir documentos en localStorage (sobrevive sin wifi, cierra navegador)**

- [ ] **Step 3: Descargar documento (generar blob y descarga)**

- [ ] **Step 4: Eliminar documento**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: documentos offline, persisten en localStorage sin necesidad de wifi"
```

---
### Task 7: Gastos - fechas restringidas al rango del viaje + dividir por participantes

**Files:**
- Modify: `frontend/src/app/features/trips/pages/expenses/modals/add-expense-modal.component.*`
- Modify: `frontend/src/app/features/trips/pages/expenses/expenses.component.*`
- Modify: `frontend/src/app/services/data-persistence.service.ts` (gastos con participantes)
- Modify: `frontend/src/app/core/services/local-api.service.ts`

**Interfaces:**
- Consumes: tripId, fechas del viaje, participantes del viaje
- Produce: gasto con fecha válida dentro del rango, división por participantes seleccionados

- [ ] **Step 1: En add-expense-modal, limitar date picker a fechas entre startDate y endDate del viaje**

- [ ] **Step 2: Selector de múltiples participantes para dividir el gasto**

- [ ] **Step 3: Calcular automáticamente cuánto debe cada persona**

- [ ] **Step 4: Mostrar quién pagó y quiénes participan en cada gasto**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: gastos con fechas restringidas al viaje y división por participantes"
```

---
### Task 8: Implementar Chat

**Files:**
- Create: `frontend/src/app/components/shared/chat/chat.component.ts`
- Create: `frontend/src/app/components/shared/chat/chat.component.html`
- Create: `frontend/src/app/components/shared/chat/chat.component.scss`
- Modify: `frontend/src/app/services/data-persistence.service.ts` (mensajes de chat por viaje)
- Modify: `frontend/src/app/components/layout/sidebar/sidebar.html` (botón chat ya existe, conectar)

**Interfaces:**
- Consumes: tripId, mensaje, userId, timestamp
- Produce: lista de mensajes en tiempo real, enviar mensaje, persistir en localStorage

- [ ] **Step 1: Crear ChatComponent con input de mensaje, lista de mensajes, avatar de usuario**

- [ ] **Step 2: Persistir mensajes en localStorage por viaje**

- [ ] **Step 3: Conectar botón de chat del sidebar al ChatComponent**

- [ ] **Step 4: Ver mensajes al refrescar (persistencia)**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: implementar chat de viaje con persistencia localStorage"
```

---
### Task 9: Itinerario - scroll de días con flechitas/arrastrar (línea única horizontal)

**Files:**
- Modify: `frontend/src/app/features/trips/pages/itinerary/itinerary-page.component.html`
- Modify: `frontend/src/app/features/trips/pages/itinerary/itinerary-page.component.scss`
- Modify: `frontend/src/app/features/trips/pages/itinerary/itinerary-page.component.ts`

**Interfaces:**
- Consumes: lista de días del itinerario
- Produce: línea horizontal de días con flechas ← → o arrastrar con ratón/dedo

- [ ] **Step 1: Cambiar vista de días de scroll vertical a línea horizontal (flex row, overflow-x auto)**

- [ ] **Step 2: Agregar flechas ← → para navegar días**

- [ ] **Step 3: Agregar soporte para arrastrar con ratón/tacto (touch drag)**

- [ ] **Step 4: Cada día ocupa solo lo que se ve, una sola línea**

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: itinerario días en línea horizontal con flechas y arrastre"
```

---
### Task 10: Corregir Dashboard - bug de pestaña (se ve vacío hasta hacer clic)

**Files:**
- Modify: `frontend/src/app/features/trips/pages/dashboard/dashboard.component.ts`
- Modify: `frontend/src/app/features/trips/pages/dashboard/dashboard.component.html`

**Interfaces:**
- Consumes: datos del viaje, gastos, itinerario
- Produce: dashboard renderizado correctamente al entrar, sin necesidad de clic

- [ ] **Step 1: Investigar causa del bug (detectar cambios no se activa al cambiar pestaña)**

- [ ] **Step 2: Forzar detección de cambios al entrar al dashboard (ChangeDetectorRef.markForCheck/detectChanges)**

- [ ] **Step 3: Verificar que datos se cargan correctamente sin hacer clic**

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "fix: dashboard no se ve vacío al entrar desde otra pestaña"
```

---
### Task 11: Quitar modo oscuro de todos los componentes

**Files:**
- Modify: `frontend/src/app/components/layout/header/header.html` (quitar botón tema)
- Modify: `frontend/src/app/components/layout/header/header.ts` (quitar toggleTheme)
- Modify: `frontend/src/app/features/trips/pages/itinerary/itinerary-page.component.ts` (quitar toggleDarkMode)
- Modify: `frontend/src/app/components/layout/theme-switcher/theme-switcher.ts` (eliminar o vaciar)

**Interfaces:**
- Consumes: nada
- Produce: app sin ninguna referencia a modo oscuro

- [ ] **Step 1: Quitar botón de tema del header**

- [ ] **Step 2: Quitar toggleDarkMode de itinerary-page.component**

- [ ] **Step 3: Eliminar ThemeSwitcher component o dejar inactivo**

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "fix: eliminar modo oscuro de todos los componentes"
```

---
### Task 12: Header scroll suave a secciones

**Files:**
- Modify: `frontend/src/app/components/pages/home/home.ts` (scrollToSection con behavior smooth)
- Modify: `frontend/src/app/components/pages/home/home.html` (verificar enlaces)

**Interfaces:**
- Consumes: sectionId
- Produce: scroll suave (animación) a la sección, no salto directo

- [ ] **Step 1: Cambiar scrollToSection para usar behavior: 'smooth' con bloque suave**

- [ ] **Step 2: Verificar que Características y Cómo Funciona hagan scroll suave**

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: scroll suave en header a secciones de home"
```

---
### Task 13: Quitar ordenar en trips, mejorar tarjeta de viaje

**Files:**
- Modify: `frontend/src/app/components/pages/trips-page/trips-page.html` (quitar filtro ordenar)
- Modify: `frontend/src/app/components/pages/trips-page/trips-page.ts` (quitar lógica de ordenamiento)
- Modify: `frontend/src/app/components/shared/card/card.html` (mejorar tarjeta con imagen/placeholder)
- Modify: `frontend/src/app/components/shared/card/card.scss` (estilos mejorados)

**Interfaces:**
- Consumes: viaje con imageUrl o placeholder
- Produce: tarjeta de viaje con imagen válida o placeholder atractivo, sin ordenar

- [ ] **Step 1: Quitar componente TripsFilters (ordenar) de trips-page**

- [ ] **Step 2: Mejorar card component con imagen de placeholder si no hay imageUrl**

- [ ] **Step 3: Verificar que las tarjetas se vean bien sin imagen real**

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "fix: quitar ordenar en trips, mejorar tarjeta de viaje con placeholder"
```

---
### Task 14: Botón crear viaje en perfil funciona

**Files:**
- Modify: `frontend/src/app/features/user/user.routes.ts` (verificar rutas)
- Modify: `frontend/src/app/features/user/user-profile.component.*` (botón crear viaje conectado)

**Interfaces:**
- Consumes: click en botón crear viaje
- Produce: navegación a crear viaje o abrir modal

- [ ] **Step 1: Identificar por qué no funciona el botón crear viaje en perfil**

- [ ] **Step 2: Conectar botón a CreateTripModal o navegación a /trips/nuevo**

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "fix: botón crear viaje en perfil funciona"
```

---
### Task 15: Ubicación exacta con WebMaps para crear actividad

**Files:**
- Modify: `frontend/src/app/features/trips/pages/itinerary/create-activity-modal/create-activity-modal.component.*`
- Modify: `frontend/src/app/features/trips/pages/itinerary/itinerary-page.component.*`

**Interfaces:**
- Consumes: búsqueda de ubicación, coordenadas
- Produce: ubicación exacta guardada en la actividad

- [ ] **Step 1: Agregar campo de ubicación con buscador (Leaflet o input con sugerencias)**

- [ ] **Step 2: Guardar coordenadas y nombre de lugar en la actividad**

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: ubicación exacta con webmaps para crear actividad en itinerario"
```

---
### Task 16: Botón configuración del sidebar con sentido

**Files:**
- Modify: `frontend/src/app/components/layout/sidebar/sidebar.html`
- Modify: `frontend/src/app/components/layout/sidebar/sidebar.scss`
- Modify: `frontend/src/app/components/layout/sidebar/sidebar.ts`

**Interfaces:**
- Consumes: click en configuración
- Produce: navegación a trip-settings o abrir modal de configuración

- [ ] **Step 1: Rediseñar botón de configuración con icono de engranaje y etiqueta clara**

- [ ] **Step 2: Conectar a trip-settings (configurar viaje, invitar, etc.)**

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "fix: botón de configuración del sidebar con sentido y diseño claro"
```

---
### Task 17: Verificación final y commit general

**Files:**
- Test: `http://localhost:4200` - todas las páginas funcionan

- [ ] **Step 1: Verificar que Angular compila sin errores**

- [ ] **Step 2: Probar flujo completo: crear viaje, invitar, gastos, itinerario, votaciones, documentos, chat**

- [ ] **Step 3: Commit final**

```bash
git add -A
git commit -m "feat: todas las mejoras del frontend implementadas y verificadas"
```

---

**Plan complete and saved to `docs/superpowers/plans/2026-12-13-mejoras-frontend-completas.md`.**

Tengo el contexto completo del código (he leído todos los componentes clave: trip.store.ts, itinerary.store.ts, expense.store.ts, expenses.component, itinerary-page.component, dashboard.component, trips-page, signup-form, sidebar, header, local-api.service, data-persistence.service, etc.).

El plan tiene 17 tareas. Son en su mayoría independientes entre sí (tocan archivos distintos). Recomiendo **Native execution** (yo implemento todo en esta sesión) porque las tareas están bien definidas y las interfaces entre ellas son claras.

Procedo con la ejecución ahora. Comienzo con Task 1 (quitar modo oscuro).