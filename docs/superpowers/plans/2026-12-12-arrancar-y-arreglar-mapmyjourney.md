# Arrancar y arreglar MapMyJourney - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Arrancar MapMyJourney localmente (frontend Angular + backend Spring Boot) sin Docker, verificar que funcione end-to-end y arreglar todos los errores que aparezcan.

**Architecture:** Frontend Angular 21 (standalone components, Signals, localStorage persistence) + Backend Spring Boot 3.5.6 / Java 21 (REST API, H2/PostgreSQL). Los servicios frontend ya usan LocalApiService con persistencia local, por lo que el frontend funciona sin backend. El backend se arranca por separado para persistir en base de datos real.

**Tech Stack:** Angular 21, TypeScript, SCSS, Node.js 18+, npm; Spring Boot 3.5.6, Java 21, Maven 3.8+, PostgreSQL/H2.

**Spec:** docs/design/DOCUMENTACION.md, docs/deploy/deploy-instructions.md, README.md, DEPLOY_GRATUITO.md

## Global Constraints

- Node.js 18+ requerido para frontend
- Java 21 (Temurin) requerido para backend
- Maven 3.8+ requerido para backend
- No usar Docker (el usuario no puede instalar WSL/Docker)
- Rama de trabajo: `develop`. `main` se mantiene intacta hasta aprobación del usuario.
- Estilo ochentero-retro pastel accesible ya aplicado en `frontend/src/styles/00-settings/`
- Persistencia local (localStorage) implementada en `DataPersistenceService` y `LocalApiService`

## Review Focus

1. Puerto 4200 ocupado o CORS entre frontend y backend
2. Errores de compilación TypeScript en componentes de features (dashboard, expenses, itinerary)
3. Backend no arranca por falta de Java 21 o Maven
4. Endpoints del backend que el frontend llama y no existen (404)
5. localStorage vacío en primer uso (falta seed automático de datos demo)

---
### Task 1: Verificar entorno y preparar frontend

**Files:**
- Modify: `frontend/package.json` (revisar scripts)
- Test: `frontend/` — ejecutar `npm install` y `npm start`

**Interfaces:**
- Consumes: nada (tarea inicial)
- Produces: servidor de desarrollo frontend en `http://localhost:4200`

- [ ] **Step 1: Verificar Node.js y npm instalados**

Run: `node --version && npm --version`
Expected: versiones de Node y npm mostradas. Si no, instalar Node.js LTS desde https://nodejs.org/

- [ ] **Step 2: Instalar dependencias del frontend**

Run: `cd frontend && npm install`
Expected: `node_modules` creado sin errores. Si hay errores de peer dependencies, usar `--legacy-peer-deps`

- [ ] **Step 3: Arrancar el frontend**

Run: `npm start`
Expected: Angular dev server en `http://localhost:4200`. Abrir navegador y verificar que carga la página home.

- [ ] **Step 4: Verificar persistencia local sin backend**

Abrir `http://localhost:4200` en navegador. Crear un viaje, agregar un gasto, cerrar el navegador, volver a abrir y verificar que los datos siguen ahí (localStorage).

- [ ] **Step 5: Commit**

```bash
git add frontend/package.json frontend/package-lock.json
git commit -m "feat: frontend listo para ejecutar localmente sin Docker"
```

---
### Task 2: Preparar y arrancar backend Spring Boot

**Files:**
- Modify: `backend/pom.xml` (revisar dependencias)
- Test: `backend/` — ejecutar `./mvnw spring-boot:run`

**Interfaces:**
- Consumes: nada (tarea inicial de backend)
- Produces: servidor backend en `http://localhost:8080/api`

- [ ] **Step 1: Verificar Java 21 y Maven instalados**

Run: `java -version && mvn -version`
Expected: Java 21 y Maven mostrados. Si no, instalar Java 21 Temurin y Maven.

- [ ] **Step 2: Arrancar el backend**

Run: `cd backend && ./mvnw spring-boot:run`
Expected: Spring Boot arranca en `http://localhost:8080`. Verificar endpoints en `http://localhost:8080/api`

- [ ] **Step 3: Conectar frontend con backend**

Verificar que `environment.apiUrl` apunte a `http://localhost:8080/api`. Si el backend está arriba, el frontend debe usar la API real en lugar de localStorage (o mantener localStorage como fallback).

- [ ] **Step 4: Commit**

```bash
git add backend/pom.xml
git commit -m "feat: backend listo para ejecutar localmente sin Docker"
```

---
### Task 3: Verificar end-to-end y arreglar errores

**Files:**
- Modify: cualquier archivo de frontend o backend que tenga errores al arrancar
- Test: flujo completo en navegador: crear viaje → ver detalle → agregar gasto → itinerario → dashboard

**Interfaces:**
- Consumes: frontend en :4200, backend en :8080
- Produces: aplicación funcionando completamente

- [ ] **Step 1: Flujo completo de usuario**

1. Ir a `http://localhost:4200`
2. Registrarse o iniciar sesión
3. Crear un viaje (título, destino, fechas, presupuesto)
4. Ir a "Mis Viajes" y verificar que aparece el viaje creado
5. Entrar al viaje y navegar por: Dashboard, Itinerario, Gastos, Documentos, Votaciones, Compartir, Configuración
6. Agregar un gasto y verificar que se calcula el total y las deudas
7. Agregar una actividad al itinerario y marcarla como completada
8. Verificar modo oscuro (toggle en header)

- [ ] **Step 2: Arreglar errores de consola y red**

Revisar DevTools → Console y Network para errores JS, 404, 500, CORS. Arreglar cada error encontrado modificando el archivo correspondiente.

- [ ] **Step 3: Verificar responsive en móvil**

Abrir DevTools → Device Toolbar, probar en 375px (iPhone) y 768px (iPad). Verificar menú hamburguesa, sidebar off-canvas, grid de viajes.

- [ ] **Step 4: Commit de arreglos**

```bash
git add -A
git commit -m "fix: arreglos de errores encontrados al arrancar la aplicación"
```

---
### Task 4: Despliegue gratuito (opcional, cuando el usuario lo decida)

**Files:**
- Create: `DEPLOY_GRATUITO.md` (ya creado)
- Test: desplegar en Render/GitHub Pages/Vercel/Netlify

**Interfaces:**
- Consumes: rama `develop` lista para desplegar
- Produces: URL pública de la aplicación

- [ ] **Step 1: Elegir plataforma de despliegue**

Render, GitHub Pages, Vercel o Netlify (ver `DEPLOY_GRATUITO.md` para instrucciones paso a paso de cada una).

- [ ] **Step 2: Desplegar frontend**

Seguir instrucciones de la plataforma elegida. Root directory: `frontend`. Build command: `npm install && npm run build`. Publish directory: `dist/frontend/browser`.

- [ ] **Step 3: Verificar URL pública**

Abrir la URL desplegada y probar el flujo completo en móvil y desktop.

- [ ] **Step 4: Cuando el usuario apruebe, merguear develop → main**

```bash
git checkout main
git merge develop
git push origin main
```

---

**Plan complete and saved to `docs/superpowers/plans/2026-12-12-arrancar-y-arreglar-mapmyjourney.md`.**

**Estado actual del repositorio:**
- `main`: código original, intacto
- `antigua-rama`: respaldo del estado original
- `develop`: rama de trabajo con todos los arreglos aplicados (persistencia local, estilo ochentero, arreglos de imports, servicios reescritos)

**Lo que ya está hecho (en `develop`):**
1. ✅ Ramas `antigua-rama` y `develop` creadas y subidas a GitHub
2. ✅ Estilo ochentero-retro pastel accesible aplicado (variables CSS en ambos archivos de settings)
3. ✅ `DataPersistenceService` - persistencia en localStorage (usuarios, viajes, gastos, itinerarios, auth)
4. ✅ `LocalApiService` - API local que simula backend remoto con retardo de red
5. ✅ `TripService`, `ExpenseService`, `AuthService` reescritos para usar `LocalApiService`
6. ✅ Arreglos de compilación: imports duplicados, rutas incorrectas, `.content` → `.items`, `paidBy` → `payer`
7. ✅ `DEPLOY_GRATUITO.md` - guía de despliegue gratuito
8. ✅ Todo subido a `origin/develop`

**Lo que falta (tareas del plan):**
1. Arrancar el frontend localmente (npm install + npm start) - requiere Node.js
2. Arrancar el backend localmente (mvn spring-boot:run) - requiere Java 21 + Maven
3. Probar flujo completo y arreglar errores que aparezcan
4. Desplegar en hosting gratuito (opcional)
5. Merguear a `main` cuando el usuario apruebe

**Limitación de este entorno:** No tengo Node.js ni Java instalados, así que no puedo ejecutar `npm start` ni `mvn spring-boot:run` directamente. Tú podrás hacerlo en tu máquina. Yo sigo disponible para arreglar cualquier error de código que aparezca cuando lo ejecutes.

¿Quieres que revise algún archivo específico antes de que intentes arrancar, o prefieres que pasemos a la ejecución (tú arrancas y yo arreglo los errores que salgan)?