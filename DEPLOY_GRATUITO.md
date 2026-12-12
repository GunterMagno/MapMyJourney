# 🚀 Despliegue Gratuito - MapMyJourney

Esta guía te permite desplegar MapMyJourney en hosting gratuito para que tú y las personas que quieras puedan usarla.

La aplicación ahora es **100% frontend con persistencia local** (localStorage), por lo que no necesitas un backend remoto. Los datos (viajes, gastos, usuarios, itinerarios) se guardan en el navegador y persisten entre sesiones.

---

## Opción A: Render (Recomendado - Full Stack)

Render soporta frontend estático y backend. Como la app es solo frontend, desplegamos como sitio estático.

### 1. Preparar el repositorio

Asegúrate de estar en la rama `develop` (o `main` cuando quieras publicar):

```bash
git checkout develop
git push origin develop
```

### 2. Crear el servicio en Render

1. Ve a [render.com](https://render.com) y crea una cuenta gratuita
2. Clic en **"New +" → "Static Site"**
3. Conecta tu cuenta de GitHub y selecciona el repositorio `MapMyJourney`
4. Configura:
   - **Name**: `mapmyjourney`
   - **Branch**: `develop` (o `main` para producción)
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist/frontend/browser`
5. Clic en **"Create Static Site"**

### 3. Variables de entorno (opcional)

En Render, en la sección **Environment Variables**, añade:

| Clave | Valor |
|-------|-------|
| `API_URL` | `https://mapmyjourney-backend.onrender.com/api` (si usas backend) |

Si no usas backend, la app funciona con localStorage automáticamente.

### 4. Acceder a tu app

Render te dará una URL como: `https://mapmyjourney.onrender.com`

---

## Opción B: GitHub Pages (Solo Frontend)

Si quieres algo aún más simple y vinculado a tu repositorio:

### 1. Instalar el adaptador de Angular para GitHub Pages

```bash
cd frontend
ng add angular-cli-ghpages --scope=frontend
```

### 2. Desplegar

```bash
npm run build
npx angular-cli-ghpages --dir=dist/frontend/browser --repo=https://github.com/GunterMagno/MapMyJourney.git --branch=develop
```

Tu app estará en: `https://guntermagno.github.io/MapMyJourney/`

---

## Opción C: Vercel (Muy rápido)

1. Ve a [vercel.com](https://vercel.com) y conecta tu GitHub
2. Importa el repositorio `MapMyJourney`
3. Configura:
   - **Framework Preset**: Angular
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/frontend/browser`
4. Clic en **Deploy**

Tu app estará en: `https://mapmyjourney.vercel.app`

---

## Opción D: Netlify

1. Ve a [netlify.com](https://netlify.com)
2. Conecta tu GitHub y selecciona el repositorio
3. Configura:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist/frontend/browser`
4. Despliega

---

## 📱 Pruebas en Móvil

Antes de compartir, verifica en tu móvil:

1. Abre la URL desplegada en Chrome/Safari móvil
2. Crea un viaje (título, destino, fechas, presupuesto)
3. Ve a "Mis Viajes" y confirma que aparece
4. Entra a un viaje y prueba:
   - Dashboard (gastos, itinerario resumen)
   - Itinerario (agregar actividades, marcar como completado)
   - Gastos (agregar gasto, ver quién debe qué)
5. Cierra el navegador y vuelve a entrar → los datos deben seguir ahí (persistencia localStorage)
6. Prueba el modo oscuro (toggle en el header)

---

## 🔄 Flujo de trabajo recomendado

```
develop  ← Aquí trabajas y pruebas los cambios
   |
   | (cuando funciona y tú lo apruebas)
   v
main     ← Aquí se despliega a producción
```

**Nunca subas directamente a `main`**. Los cambios van a `develop`, y tú me dices cuándo pasar a `main`.

---

## ⚠️ Limitaciones de localStorage

| Aspecto | Detalle |
|---------|---------|
| Datos | Se guardan en el navegador de cada usuario |
| Límite | ~5-10 MB por dominio (suficiente para muchos viajes) |
| Compartir | Los datos no se sincronizan entre dispositivos diferentes |
| Borrar | Si el usuario borra datos del navegador, se pierden los viajes |

Para producción real con sincronización entre dispositivos, necesitarías un backend (el código en `backend/` está listo para conectar cuando quieras).

---

## Comandos útiles

```bash
# Ver ramas
git branch -a

# Cambiar a develop (trabajo)
git checkout develop

# Cambiar a main (producción - solo cuando tú digas)
git checkout main

# Subir cambios
git add -A
git commit -m "mensaje"
git push origin develop
```
