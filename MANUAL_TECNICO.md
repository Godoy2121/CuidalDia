# Manual Técnico — CuidalDía

> Aplicación web progresiva (PWA) para la coordinación del cuidado de personas mayores entre familiares.  
> Fecha de elaboración: junio 2026

---

## Índice

1. [Visión general](#1-visión-general)
2. [Stack tecnológico](#2-stack-tecnológico)
3. [Estructura del proyecto](#3-estructura-del-proyecto)
4. [Configuración inicial](#4-configuración-inicial)
5. [Firebase: servicios y configuración](#5-firebase-servicios-y-configuración)
6. [Modelo de datos (Firestore)](#6-modelo-de-datos-firestore)
7. [Reglas de seguridad](#7-reglas-de-seguridad)
8. [Autenticación](#8-autenticación)
9. [Arquitectura del frontend](#9-arquitectura-del-frontend)
10. [Hooks de Firebase](#10-hooks-de-firebase)
11. [Notificaciones push](#11-notificaciones-push)
12. [Progressive Web App (PWA)](#12-progressive-web-app-pwa)
13. [Accesibilidad](#13-accesibilidad)
14. [Variables de entorno y seguridad](#14-variables-de-entorno-y-seguridad)
15. [Despliegue](#15-despliegue)
16. [Costes](#16-costes)

---

## 1. Visión general

CuidalDía permite a familias coordinar el cuidado de una persona mayor de forma compartida y en tiempo real. Los pilares de diseño son:

- **Multi-perfil**: un usuario puede gestionar varios perfiles (p.ej., "Abuela Carmen" y "Abuelo José").
- **Multi-familiar**: varios familiares comparten el mismo perfil mediante un sistema de invitación por enlace.
- **Coste cero inicial**: toda la infraestructura corre sobre el nivel gratuito (o casi gratuito) de Firebase.
- **Accesible**: funciona en móviles de todas las edades, con control de tamaño de letra y objetivos táctiles mínimos de 44 px.
- **Instalable**: es una PWA que el usuario puede añadir a la pantalla de inicio del móvil como si fuera una app nativa.

---

## 2. Stack tecnológico

| Capa | Tecnología | Versión | Motivo de elección |
|---|---|---|---|
| Lenguaje | TypeScript | ~6.0 | Tipado estático, autocompletado, menos errores en runtime |
| Framework UI | React | ^19 | Componentes declarativos, ecosistema maduro |
| Bundler | Vite | ^8 | Builds ultrarrápidos, HMR instantáneo |
| Estilos | Tailwind CSS v4 | ^4.3 | Utilidades CSS sin CSS custom, compatible con rem para accesibilidad |
| Router | React Router | ^7 | Routing SPA con rutas protegidas |
| Fechas | date-fns | ^4.4 | Biblioteca de fechas ligera y modular |
| Iconos | Lucide React | ^1.17 | Iconos SVG consistentes y tree-shakeable |
| Auth | Firebase Auth | ^12 | Google Sign-In sin gestionar contraseñas propias |
| Base de datos | Cloud Firestore | ^12 | NoSQL en tiempo real, sin servidor, escala automáticamente |
| Almacenamiento | Firebase Storage | ^12 | Fotos de medicamentos e historial médico |
| Funciones | Cloud Functions v2 | firebase-functions ^6 | Notificaciones push sin servidor propio |
| Notificaciones | Firebase Cloud Messaging (FCM) | — | Push nativo en Android, iOS y escritorio |
| Hosting | Firebase Hosting | — | CDN global, HTTPS automático, SPA rewrites |
| PWA | vite-plugin-pwa | ^1.3 | Service Worker con Workbox, manifest, caché offline |

---

## 3. Estructura del proyecto

```
CUIDALDIA/
├── functions/                  # Cloud Functions (Node.js 22, TypeScript)
│   ├── src/index.ts            # Funciones onNewDailyLog y onNewAppointment
│   ├── package.json
│   └── tsconfig.json
├── public/
│   ├── firebase-messaging-sw.js  # Service Worker de FCM (notificaciones background)
│   ├── pwa-192.svg             # Icono PWA 192×192
│   └── pwa-512.svg             # Icono PWA 512×512
├── src/
│   ├── components/
│   │   ├── profile/            # Tabs del perfil de cada persona cuidada
│   │   │   ├── DailyLogTab.tsx       # Tab "Notas" — anotaciones diarias
│   │   │   ├── AppointmentsTab.tsx   # Tab "Citas" — citas médicas
│   │   │   ├── MedicationsTab.tsx    # Tab genérico de fotos (Historial/Medicamentos)
│   │   │   ├── CalendarTab.tsx       # Tab "Calendario" — vista mensual
│   │   │   └── MembersTab.tsx        # Tab "Familia" — miembros e invitaciones
│   │   └── ui/                 # Componentes reutilizables (Button, Input, Modal, Card)
│   ├── contexts/
│   │   └── AuthContext.tsx     # Proveedor de autenticación global
│   ├── hooks/                  # Lógica de negocio encapsulada
│   │   ├── useProfiles.ts      # CRUD de perfiles + joinProfile + deleteProfile
│   │   ├── useProfile.ts       # Escucha en tiempo real de un perfil concreto
│   │   ├── useDailyLogs.ts     # Anotaciones del día
│   │   ├── useMonthLogs.ts     # Anotaciones del mes (para calendario)
│   │   ├── useAppointments.ts  # Citas médicas
│   │   ├── useMedicationPhotos.ts  # Fotos (Historial y Medicamentos)
│   │   ├── useFontSize.ts      # Control A− / A+ persistido en localStorage
│   │   ├── useInstallPrompt.ts # Banner PWA de instalación
│   │   └── usePushNotifications.ts  # Registro del token FCM
│   ├── lib/
│   │   └── firebase.ts         # Inicialización y exportación de servicios Firebase
│   ├── pages/
│   │   ├── LoginPage.tsx       # Pantalla de login (solo Google)
│   │   ├── HomePage.tsx        # Lista de perfiles del usuario
│   │   ├── ProfilePage.tsx     # Vista de un perfil con sus 6 tabs
│   │   └── InvitePage.tsx      # Flujo de aceptación de invitación
│   ├── types/index.ts          # Interfaces TypeScript globales
│   ├── App.tsx                 # Router principal y rutas protegidas
│   ├── main.tsx                # Punto de entrada (llama a initFontSize antes de montar React)
│   └── index.css               # Estilos base de accesibilidad
├── .env                        # Variables de entorno locales (NO subir a Git)
├── .env.example                # Plantilla pública de variables de entorno
├── firebase.json               # Configuración de servicios Firebase a desplegar
├── firestore.rules             # Reglas de seguridad de Firestore
├── firestore.indexes.json      # Índices compuestos de Firestore
├── storage.rules               # Reglas de seguridad de Firebase Storage
└── vite.config.ts              # Configuración de Vite + PWA
```

---

## 4. Configuración inicial

### 4.1 Crear el proyecto Vite + React

```bash
npm create vite@latest cuidaldia -- --template react-ts
cd cuidaldia
npm install
```

### 4.2 Instalar dependencias

```bash
# Runtime
npm install firebase react-router-dom date-fns lucide-react

# Dev: Tailwind v4 (se integra como plugin de Vite, sin postcss)
npm install -D tailwindcss @tailwindcss/vite

# Dev: PWA
npm install -D vite-plugin-pwa
```

### 4.3 Configurar Tailwind v4 en vite.config.ts

Tailwind v4 no usa `tailwind.config.js` ni PostCSS. Se añade directamente como plugin de Vite:

```ts
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA({ ... })]
})
```

Y en `src/index.css`:

```css
@import "tailwindcss";
```

### 4.4 Inicializar Firebase CLI

```bash
npm install -g firebase-tools
firebase login
firebase init   # seleccionar: Hosting, Firestore, Storage, Functions
```

---

## 5. Firebase: servicios y configuración

### 5.1 Servicios utilizados

| Servicio | Plan | Uso |
|---|---|---|
| Authentication | Spark (gratis) | Login con Google |
| Cloud Firestore | Spark (gratis) | Base de datos en tiempo real |
| Firebase Storage | Blaze (pay-as-you-go, prácticamente gratis) | Fotos de historial y medicamentos |
| Cloud Functions | Blaze (nivel gratuito: 2M llamadas/mes) | Notificaciones push al detectar nuevos documentos |
| Firebase Hosting | Spark (gratis) | Servir la SPA con CDN |
| Firebase Cloud Messaging | Gratis | Envío de notificaciones push |

### 5.2 Inicialización en el frontend

```ts
// src/lib/firebase.ts
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: '...',
  authDomain: 'cuidaldia.firebaseapp.com',
  projectId: 'cuidaldia',
  storageBucket: 'cuidaldia.firebasestorage.app',
  messagingSenderId: '342831117769',
  appId: '...',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db   = getFirestore(app)
export const storage = getStorage(app)
```

> **Nota de seguridad**: La Firebase API key del frontend es pública por diseño. La seguridad real la imponen las reglas de Firestore y Storage, no esta clave.

---

## 6. Modelo de datos (Firestore)

Firestore es una base de datos NoSQL orientada a documentos, organizada en colecciones y subcolecciones.

### 6.1 Colección raíz: `profiles`

Cada documento representa a una persona cuidada.

```
profiles/{profileId}
  name: string              // "Abuela Carmen"
  notes: string             // Descripción opcional
  createdBy: string         // UID del creador (administrador)
  createdAt: Timestamp
  members: {                // Mapa de miembros con acceso
    [uid]: {
      uid: string
      displayName: string
      email: string
      role: 'admin' | 'editor' | 'viewer'
      joinedAt: Timestamp
    }
  }
```

**Decisión de diseño**: Los miembros se almacenan como un mapa dentro del propio documento del perfil, no como una subcolección. Esto permite consultar `where('members.{uid}', '!=', null)` para obtener todos los perfiles a los que un usuario tiene acceso en una sola query, sin necesidad de joins.

### 6.2 Subcolecciones de `profiles/{profileId}`

#### `dailyLogs` — Anotaciones diarias

```
dailyLogs/{logId}
  date: string              // "2026-06-10" (formato ISO, indexable)
  authorId: string
  authorName: string
  type: 'medication' | 'meal' | 'hygiene' | 'mood' | 'incident' | 'general'
  content: string
  createdAt: Timestamp
```

Requiere un **índice compuesto**: `date ASC + createdAt DESC`.  
Esto permite consultar `where('date', '==', 'yyyy-MM-dd')` ordenado por hora de creación.

#### `appointments` — Citas médicas

```
appointments/{appointmentId}
  title: string             // "Revisión cardiología"
  datetime: Timestamp
  doctor: string            // Opcional
  location: string          // Opcional
  notes: string             // Opcional
  createdBy: string
  createdAt: Timestamp
```

#### `medicationPhotos` — Fotos de medicamentos

```
medicationPhotos/{photoId}
  photoURL: string          // URL pública en Firebase Storage
  storagePath: string       // Ruta en Storage (para poder borrar)
  note: string              // Nota opcional
  authorId: string
  authorName: string
  createdAt: Timestamp
```

#### `historialPhotos` — Fotos de historial médico

Estructura idéntica a `medicationPhotos`. Son colecciones separadas para que el contenido sea independiente.

### 6.3 Colección raíz: `invites`

```
invites/{inviteId}
  profileId: string
  profileName: string
  createdBy: string
  createdByName: string
  createdAt: Timestamp
  expiresAt: Timestamp      // createdAt + 7 días
  used: boolean
```

El `inviteId` generado por Firestore tiene 20 caracteres aleatorios, lo que lo hace suficientemente difícil de adivinar.

### 6.4 Colección raíz: `users`

Almacena los tokens FCM para notificaciones push.

```
users/{uid}
  fcmTokens: string[]       // Array de tokens FCM del dispositivo
```

Un mismo usuario puede tener varios tokens (móvil, tablet, navegador de escritorio).

---

## 7. Reglas de seguridad

### 7.1 Firestore (`firestore.rules`)

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /profiles/{profileId} {
      // Solo miembros del perfil pueden leer
      allow read: if request.auth != null
        && request.auth.uid in resource.data.members;

      // Cualquier usuario autenticado puede crear un perfil
      allow create: if request.auth != null;

      // Solo el administrador puede borrar
      allow delete: if request.auth != null
        && request.auth.uid in resource.data.members
        && resource.data.members[request.auth.uid].role == 'admin';

      // Miembro existente actualiza, O usuario nuevo que se añade a sí mismo via invitación
      allow update: if request.auth != null && (
        request.auth.uid in resource.data.members
        ||
        (
          !(request.auth.uid in resource.data.members) &&
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['members']) &&
          request.resource.data.members.keys().hasAll(resource.data.members.keys()) &&
          request.auth.uid in request.resource.data.members
        )
      );

      // Todas las subcolecciones: solo miembros del perfil
      match /{subcollection}/{docId} {
        allow read, write: if request.auth != null
          && request.auth.uid in get(/databases/$(database)/documents/profiles/$(profileId)).data.members;
      }
    }

    match /invites/{inviteId} {
      allow read, create, update: if request.auth != null;
    }

    // Tokens FCM — cada usuario solo accede a los suyos
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

**Patrón de auto-join**: El `allow update` para invitaciones tiene una lógica especial. Un usuario que aún no es miembro puede añadirse a sí mismo, pero la regla verifica que:
1. La única clave modificada es `members`.
2. No se han eliminado miembros existentes (solo se añade el nuevo).
3. El uid del solicitante está en el nuevo mapa de miembros.

### 7.2 Storage (`storage.rules`)

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /profiles/{profileId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
        && request.resource.size < 10 * 1024 * 1024   // máx 10 MB
        && request.resource.contentType.matches('image/.*');
      allow delete: if request.auth != null;
    }
  }
}
```

---

## 8. Autenticación

Se usa exclusivamente **Google Sign-In** mediante `signInWithPopup`. Se descartó `signInWithRedirect` porque en Safari para iOS el flujo de redirección utiliza cookies de terceros entre dominios (`cuidaldia.web.app` ↔ `cuidaldia.firebaseapp.com`), que Safari bloquea por defecto.

```ts
// src/contexts/AuthContext.tsx
const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider()
  await signInWithPopup(auth, provider)
}
```

El `AuthContext` expone `{ user, loading, logout }` a toda la aplicación. Las rutas protegidas (`ProtectedRoute`) redirigen a `/login` si `user` es `null`.

### Flujo de invitación

1. El familiar administrador genera un enlace desde la pestaña "Familia".
2. El enlace tiene la forma `https://cuidaldia.web.app/invite/{inviteId}`.
3. Al abrirlo, `InvitePage` detecta si el usuario está autenticado:
   - **Sí**: llama a `joinProfile()` automáticamente vía `useEffect`.
   - **No**: muestra el botón de Google inline (sin redirigir a `/login`, para no perder el `inviteId`).
4. `joinProfile()` usa `setDoc` con `merge: true` para añadirse al mapa `members` sin sobreescribir datos existentes.

---

## 9. Arquitectura del frontend

### 9.1 Enrutado

```
/               → HomePage (lista de perfiles)
/profile/:id    → ProfilePage (6 tabs del perfil)
/invite/:id     → InvitePage (aceptar invitación)
/login          → LoginPage
```

### 9.2 ProfilePage y sus tabs

`ProfilePage` gestiona el estado compartido entre tabs: `selectedDate` y `activeTab`. Cuando el usuario pulsa una fecha en el Calendario, `handleCalendarSelectDate` cambia la fecha **y** navega al tab "Notas" automáticamente.

```
Notas       → DailyLogTab      — anotaciones diarias con navegación por fecha
Citas       → AppointmentsTab  — citas médicas futuras y pasadas
Historial   → MedicationsTab   — fotos de informes, analíticas, recetas
Medicamentos → MedicationsTab  — fotos de la lista de medicación
Calendario  → CalendarTab      — vista mensual con dots de anotaciones y citas
Familia     → MembersTab       — lista de miembros + generador de invitaciones
```

"Historial" y "Medicamentos" usan el mismo componente `MedicationsTab` con distintas props (`subcollection`, `emptyTitle`, `emptySubtitle`), lo que evita duplicación de código.

### 9.3 Actualizaciones en tiempo real

Todos los hooks usan `onSnapshot` de Firestore, que mantiene una conexión WebSocket abierta y notifica a React de cualquier cambio. Esto significa que si un familiar en otro dispositivo añade una anotación, aparece en pantalla sin necesidad de refrescar.

```ts
const unsubscribe = onSnapshot(query, (snap) => {
  setData(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  setLoading(false)
}, () => setLoading(false))  // handler de error para no quedar en estado loading

return unsubscribe  // se llama al desmontar el componente
```

---

## 10. Hooks de Firebase

### `useProfiles`
- Escucha todos los perfiles donde el uid del usuario aparece como clave en `members`.
- Query: `where('members.{uid}', '!=', null)`.
- Expone: `profiles`, `loading`, `createProfile`, `joinProfile`, `deleteProfile`.

### `useProfile(profileId)`
- Escucha un único documento de perfil para mostrar su nombre en el header.

### `useDailyLogs(profileId, dateStr)`
- Filtra por `date == 'yyyy-MM-dd'` y ordena por `createdAt DESC`.
- Necesita el índice compuesto (`date ASC + createdAt DESC`).

### `useMonthLogs(profileId, month)`
- Consulta todos los logs de un mes con `date >= inicio` y `date <= fin`.
- Devuelve `Record<string, DailyLog['type'][]>` para pintar puntos en el calendario.

### `useAppointments(profileId)`
- Escucha todas las citas ordenadas por `datetime ASC`.
- Convierte `Timestamp` de Firestore a `Date` de JS al recibir los datos.
- Expone: `appointments`, `loading`, `addAppointment`, `deleteAppointment`.

### `useMedicationPhotos(profileId, subcollection)`
- Parámetro `subcollection` determina si opera sobre `medicationPhotos` o `historialPhotos`.
- `addPhoto(file, note)`: sube la imagen a Storage, obtiene la URL pública y guarda el documento en Firestore.
- `removePhoto(photo)`: borra el documento de Firestore y el objeto de Storage.

### `useFontSize`
- Tres niveles: `normal` (sin override), `large` (115%), `xlarge` (130%).
- Persiste en `localStorage` y aplica CSS en `document.documentElement.style.fontSize`.
- `initFontSize()` se llama en `main.tsx` **antes** de montar React para evitar parpadeo.

### `useInstallPrompt`
- Captura el evento `beforeinstallprompt` del navegador.
- Expone `{ canInstall, install, dismiss }`.
- `dismiss()` guarda en `localStorage` para no volver a mostrar el banner.

### `usePushNotifications(uid)`
- Al iniciar sesión, solicita permiso de notificaciones al navegador.
- Obtiene el token FCM con `getToken(messaging, { vapidKey })`.
- Guarda el token en `users/{uid}` con `arrayUnion` (pueden coexistir varios tokens por usuario).

---

## 11. Notificaciones push

### 11.1 Arquitectura

```
Usuario A añade anotación
       ↓
  Firestore escribe el documento
       ↓
  Cloud Function (onNewDailyLog) se dispara en europe-west1
       ↓
  Lee el perfil → obtiene UIDs de otros miembros
       ↓
  Lee users/{uid} de cada miembro → obtiene sus tokens FCM
       ↓
  admin.messaging().sendEachForMulticast({ tokens, notification })
       ↓
  FCM entrega la notificación push al dispositivo de cada familiar
```

### 11.2 Cloud Functions

Hay dos funciones (`onNewDailyLog` y `onNewAppointment`), ambas del tipo `onDocumentCreated` (se disparan al crear un nuevo documento, nunca en actualizaciones o borrados).

```ts
export const onNewDailyLog = onDocumentCreated(
  { document: 'profiles/{profileId}/dailyLogs/{logId}', region: 'europe-west1' },
  async (event) => {
    // La región coincide con la de Firestore (eur3) para minimizar latencia
  }
)
```

### 11.3 Service Worker de FCM

Para recibir notificaciones cuando la app está en segundo plano o cerrada, el navegador necesita un Service Worker específico de FCM. Debe estar en la raíz del dominio (`/firebase-messaging-sw.js`) y usa el SDK compat de Firebase via `importScripts`:

```js
// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js')

firebase.initializeApp({ /* config */ })
const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: '/pwa-192.svg',
  })
})
```

### 11.4 Clave VAPID

La clave VAPID (Voluntary Application Server Identification) es un par de claves criptográficas que el navegador usa para verificar que las notificaciones provienen de un servidor legítimo. La clave **pública** se usa en el frontend; la privada la gestiona Firebase internamente.

Se genera en: Firebase Console → Configuración del proyecto → Cloud Messaging → Configuración web → Generar par de claves.

Se almacena en `.env` (nunca en el repositorio):
```
VITE_VAPID_KEY=tu_clave_vapid_publica_aqui
```

---

## 12. Progressive Web App (PWA)

### 12.1 Web App Manifest

Define cómo se comporta la app cuando se instala:

```json
{
  "name": "CuidalDía",
  "short_name": "CuidalDía",
  "display": "standalone",
  "theme_color": "#059669",
  "background_color": "#f9fafb",
  "start_url": "/",
  "lang": "es"
}
```

- `display: standalone` → se abre sin barra de navegador, como una app nativa.
- `theme_color` → color de la barra de estado del sistema en Android.

### 12.2 Service Worker con Workbox

`vite-plugin-pwa` genera automáticamente un Service Worker con `generateSW`. Estrategias de caché configuradas:

| URL | Estrategia | Motivo |
|---|---|---|
| `firestore.googleapis.com/*` | NetworkFirst (timeout 10s) | Los datos deben ser frescos; si hay red, se usa. Si no, se sirve lo cacheado |
| `fonts.googleapis.com/*` | CacheFirst | Las fuentes no cambian; se sirven desde caché para máxima velocidad |
| Resto de assets (JS, CSS, HTML) | Precache | Se precachean en instalación para funcionamiento offline |

### 12.3 Banner de instalación

Se captura el evento `beforeinstallprompt` (Chrome/Android). En Safari para iOS no existe este evento: el usuario debe usar "Añadir a inicio" desde el menú de compartir del navegador.

---

## 13. Accesibilidad

### Tamaño de letra adaptable

El usuario puede cambiar el tamaño de letra desde el header (botones A− / A+). Los tres niveles se implementan modificando `document.documentElement.style.fontSize`:

- Normal: sin override (hereda del sistema)
- Grande: 115%
- Muy grande: 130%

Al usar porcentaje sobre el `<html>`, todas las unidades `rem` de Tailwind escalan proporcionalmente. Esto también respeta el tamaño de fuente configurado en los ajustes del sistema operativo del móvil, ya que se apila sobre él.

### Objetivos táctiles

```css
/* src/index.css */
button, [role="button"] {
  min-height: 44px;
  min-width: 44px;
}
```

44 px es el mínimo recomendado por las guías de accesibilidad de Apple (HIG) y Google (Material Design) para que los elementos sean fácilmente pulsables con el dedo.

---

## 14. Variables de entorno y seguridad

### Qué va en `.env` (privado, en `.gitignore`)

```
VITE_VAPID_KEY=tu_clave_vapid_publica_aqui
```

### Qué puede estar en el código (público por diseño)

- `firebaseConfig` (apiKey, projectId…): es una config pública de Firebase. La seguridad la dan las reglas de Firestore/Storage.
- URLs de la app.

### Qué NUNCA debe estar en el código ni en Git

- Archivos `.json` de cuenta de servicio de Firebase Admin (para el SDK Admin).
- Claves privadas de APIs de terceros.
- Contraseñas.

Las Cloud Functions usan el SDK Admin con `admin.initializeApp()` sin parámetros. En el entorno de Cloud Functions, Firebase inyecta automáticamente las credenciales de la cuenta de servicio. No se necesita ningún archivo `.json` de credenciales.

---

## 15. Despliegue

### Comandos habituales

```bash
# Solo frontend (más rápido, para cambios de UI)
npm run build && npx firebase deploy --only hosting

# Solo reglas (cambio de permisos sin tocar la app)
npx firebase deploy --only firestore,storage

# Solo Cloud Functions (cambios en notificaciones)
cd functions && npm run build && cd ..
npx firebase deploy --only functions

# Todo a la vez
npm run build && npx firebase deploy
```

### `firebase.json`

```json
{
  "functions": [{ "source": "functions", "codebase": "default" }],
  "hosting": {
    "public": "dist",
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  },
  "firestore": { "rules": "firestore.rules", "indexes": "firestore.indexes.json" },
  "storage": { "rules": "storage.rules" }
}
```

El rewrite `**` → `/index.html` es esencial para que el router del cliente (React Router) funcione correctamente al acceder a cualquier URL directamente.

### `.firebaserc`

```json
{ "projects": { "default": "cuidaldia" } }
```

---

## 16. Costes

### Plan Spark (gratuito)

Suficiente para: Auth, Firestore (50K lecturas/día, 20K escrituras/día), Hosting (10 GB/mes).

### Plan Blaze (pay-as-you-go)

Necesario para: Storage y Cloud Functions. Con el volumen de una app familiar (<20 usuarios activos):

| Servicio | Uso estimado/mes | Coste estimado |
|---|---|---|
| Cloud Functions | ~5.000 invocaciones | **0 €** (límite gratuito: 2M) |
| Firebase Storage | ~500 MB almacenados, ~2 GB tráfico | **0 €** (límite gratuito: 5 GB almacén, 1 GB/día tráfico) |
| **Total** | — | **~0 €/mes** |

Se recomienda configurar una **alerta de presupuesto en 0 €** en Google Cloud Console para recibir un aviso si algún mes se genera algún cargo inesperado.
