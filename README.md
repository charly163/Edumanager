# EduManager — CFP N° 413 (U.Mu.Pla.)

Plataforma integral de gestión académica y administrativa para el **Centro de Formación Profesional N° 413 — Unión de Mujeres Platenses (La Plata)**, desplegada **100% en Netlify** (gratis):

1. **Landing Pública de Expo & Preinscripción (`/expo.html`):** catálogo filtrable de cursos por familia profesional y turno, grilla de días/horarios y ficha de preinscripción con carga digital de DNI (frente/dorso) y analítico/certificado.
2. **Panel Administrativo (`/`):** SPA en TypeScript + Vite con login por roles. Gestión de alumnos (importación masiva desde Excel), profesores, cursos (horarios, aulas, planificación PDF), inscripciones, pagos, asistencias, preinscripciones de la Expo y **usuarios del panel** (altas, edición de rol/contraseña y bajas).

Producción: **https://cfp413.netlify.app**

---

## 🧭 Arquitectura

```text
Navegador
   │
   ├─ / , /expo.html, /assets, /css, /js, /data  →  archivos estáticos (Vite build → dist/)
   │
   └─ /api/*  ──redirect──▶  Netlify Function netlify/functions/api.js (router)
                                 │
                                 ├─ server/api/*.js  → un handler por recurso
                                 ├─ PostgreSQL (Neon, serverless)  → env DATABASE_URL
                                 ├─ Netlify Blobs (store edumanager-uploads) → DNI, analíticos, PDFs
                                 └─ JWT en cookie httpOnly         → env JWT_SECRET
```

| Pieza | Tecnología | Notas |
|---|---|---|
| Frontend | TypeScript + Vite (`index.html`/`index.tsx`/`index.css`) | Build → `dist/` |
| Landing pública | HTML/CSS/JS vanilla (`public/expo.html`, `public/js/expo.js`) | Se copia tal cual a `dist/` |
| API | Netlify Functions (Node.js ESM, estilo Request/Response) | Router `netlify/functions/api.js` + handlers en `server/api/` |
| Base de datos | **Neon Postgres** | Esquema en `db/schema-postgres.sql` |
| Archivos | **Netlify Blobs** | Sin disco en serverless; URLs `/api/files/<key>` protegidas con auth |
| Auth | Login usuario/contraseña → JWT en cookie `edumanager_session` (12 h) | Roles `admin` y `profesor` (ambos acceso total por ahora) |
| Catálogo estático | `public/data/cursos_2026.json` | Fuente de la landing; los cursos reales viven en la tabla `cursos` |

### Endpoints API (`/api/*` → `netlify/functions/api/*.js`)

| Ruta | Métodos | Auth |
|---|---|---|
| `/api/auth/login` `/api/auth/logout` `/api/auth/me` | POST/GET | login público; `me` requiere sesión |
| `/api/usuarios` | GET/POST/PUT/DELETE | sí (nunca expone `password_hash`) |
| `/api/alumnos` | GET/POST/PUT/DELETE | sí |
| `/api/profesores` | GET/POST/PUT/DELETE | sí |
| `/api/cursos` | GET/POST/PUT/DELETE | sí |
| `/api/inscripciones` | GET/POST/PUT/DELETE | sí |
| `/api/pagos` | GET/POST/PUT/DELETE | sí (permite asociar cada pago a un curso) |
| `/api/asistencias` | GET/POST/DELETE | sí |
| `/api/upload` | POST (multipart, solo PDF ≤ 20 MB) | sí |
| `/api/files/<key>` | GET/HEAD (streaming desde Blobs) | sí |
| `/api/preinscripciones` | GET lista / PUT / DELETE | sí |
| `/api/preinscripciones?stats=1` | GET conteo por curso | **público** (lo usa la landing) |
| `/api/preinscripciones` | POST multipart (DNI, analítico ≤ 8 MB) | **público** (formulario Expo) |

Las respuestas replican los contratos de los antiguos `api/*_api.php` (mismos campos JSON, mismos códigos de error), por lo que el frontend apenas cambió.

---

## 🚀 Setup desde cero

### 1. Base de datos (Neon)

1. Crear cuenta gratis en <https://neon.tech> → nuevo proyecto (región cercana, ej. `sa-east-1` o `us-east-1`).
2. Copiar el **connection string** (incluye `postgres://user:pass@host/db?sslmode=require`).
3. En el SQL Editor de Neon, pegar y ejecutar `db/schema-postgres.sql`.

Si la base ya estaba creada, aplicar la migración para asociar pagos a cursos:

```powershell
$env:DATABASE_URL="postgres://..."
node scripts/migrate-add-pagos-curso.mjs
```

Los pagos existentes quedan sin curso (`id_curso = NULL`); los nuevos pueden asociarse desde la vista Pagos.

### 2. Variables de entorno en Netlify

En *Site configuration → Environment variables*:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | Connection string de Neon |
| `JWT_SECRET` | String aleatorio largo (ej. `openssl rand -hex 32`) |

> `netlify dev` local también las lee desde `.env` en la raíz (ver `.env.example` si existe; nunca commitear `.env`).

### 3. Usuarios del panel

```powershell
$env:DATABASE_URL="postgres://..."
node scripts/create-user.mjs admin "Nombre Apellido" admin
node scripts/create-user.mjs profe "Nombre Apellido" profesor
```

La contraseña se pide de forma interactiva. Ambos roles tienen acceso total hoy; el campo `rol` queda para diferenciar permisos en el futuro.

> Alternativa sin script: una vez dentro del panel, la vista **Usuarios** (`/api/usuarios`) permite crear, editar (nombre, rol, contraseña) y eliminar usuarios directamente desde la UI.

### 4. Deploy

Opción A — Git (recomendada):
- Conectar el repo `charly163/Edumanager` en Netlify. Build command `npm run build`, publish `dist` (ya configurado en `netlify.toml`; Netlify lo autodetecta por Vite).
- Cada push a la rama conectada redeploya.

Opción B — CLI:
```powershell
npm i -g netlify-cli
netlify login
netlify link          # o crear sitio nuevo
netlify env:set DATABASE_URL "postgres://..."
netlify env:set JWT_SECRET "..."
netlify deploy --prod
```

---

## 💻 Desarrollo local

### Panel + API (recomendado, igual que producción)

```powershell
npm install
# .env con DATABASE_URL y JWT_SECRET
npx netlify-cli dev        # sirve estáticos + functions + blobs en local
# abrir http://localhost:8888
```

### Solo el frontend (sin backend)

```powershell
npm run dev    # Vite en :5173 — las llamadas /api fallarán sin netlify dev
```

### Modo legacy PHP/MySQL (XAMPP) — en desuso

La carpeta `api/` (PHP) y `database.sql` (MySQL) se conservan solo como referencia del esquema original y para desarrollo local con Apache+MySQL. **PHP/MySQL se deja de usar**: el frontend ahora llama `/api/<recurso>` (sin `_api.php`), que en XAMPP no existe — para trabajar en local usar `netlify dev` (ver arriba).

---

## 🗄️ Migración de datos MySQL → Neon (one-shot)

Si la base local XAMPP tiene datos reales:

```powershell
$env:DATABASE_URL="postgres://...neon..."
$env:MYSQL_URL="mysql://root@localhost:3306/edumanager"
node scripts/migrate-from-mysql.mjs
```

- Copia tablas en orden FK: `profesores → alumnos → cursos → inscripciones → preinscripciones → pagos → asistencias → usuarios`.
- Idempotente (`ON CONFLICT DO NOTHING`); se puede re-ejecutar.
- **Los archivos de `uploads/` no se migran** (Blobs no tiene importador): las columnas `dni_frente_url`/`planificacion_pdf_url` seguirán apuntando a rutas viejas. Para archivos nuevos todo funciona vía API.

---

## 🗺️ Mapa de archivos

```text
edumanager/
├── netlify.toml                 # build, publish=dist, redirects /api/* → functions
├── index.html / index.tsx       # Panel admin SPA (login + CRUD + gestión de usuarios)
├── index.css                    # Estilos del panel (misma paleta que la landing)
├── vite.config.ts               # Build de Vite; el proxy /api apunta al PHP legacy (obsoleto, usar `netlify dev`)
├── public/                      # Se copia tal cual a dist/
│   ├── expo.html                # Landing pública Expo & Preinscripción
│   ├── css/expo.css             # Estilos landing (paleta #FFFBF0, #F5F0E1, #6B7363, #FFE55E, #A5C914)
│   ├── js/expo.js               # Filtros, selección de curso, POST a /api/preinscripciones
│   ├── data/cursos_2026.json    # Catálogo de referencia (39 trayectos, 12 familias)
│   └── assets/logo-cfp413.jpg   # Logo institucional y favicon
├── netlify/functions/
│   └── api.js                   # Único endpoint function: rutea /api/<recurso> → server/api/
├── server/                      # Implementación de la API (importada por la function)
│   ├── lib/
│   │   ├── db.js                # Pool pg → DATABASE_URL (Neon)
│   │   ├── auth.js              # bcrypt + JWT + cookie de sesión
│   │   ├── blobs.js             # Wrapper @netlify/blobs (store edumanager-uploads)
│   │   └── http.js              # Helpers de respuesta JSON
│   └── api/                     # Un archivo por recurso (auth, alumnos, profesores,
│                                # cursos, inscripciones, pagos, asistencias,
│                                # preinscripciones, usuarios, upload, files)
├── db/schema-postgres.sql       # Esquema Neon (incluye tabla usuarios)
├── scripts/
│   ├── create-user.mjs          # Alta de usuarios admin/profesor
│   ├── migrate-from-mysql.mjs   # Migración one-shot MySQL → Neon
│   └── migrate-add-pagos-curso.mjs # Agrega la relación opcional entre pagos y cursos
├── database.sql                 # Esquema MySQL legacy (XAMPP)
├── api/*.php                    # Backend PHP legacy (XAMPP) — NO se despliega
└── docs/designs/                # Roadmap y análisis (ver roadmap_genube_softland_egm.md)
```

---

## 🔐 Notas de seguridad

- **Nunca commitear `.env`** ni `JWT_SECRET`/`DATABASE_URL` en el repo (están en `.gitignore`).
- La cookie de sesión es `HttpOnly + Secure + SameSite=Lax`; el JWT se verifica en cada función protegida.
- `GET /api/preinscripciones?stats=1` y `POST /api/preinscripciones` son públicos **a propósito** (los usa la landing). El resto del panel exige sesión.
- Los archivos subidos (DNI, analíticos, PDFs) se sirven solo por `/api/files/*` con sesión activa — no hay URLs públicas a documentos personales.
- Pendiente a futuro: rate-limit en `preinscripciones` POST, expiración/revisión de DNI, diferenciación de permisos por rol.

## 📌 Estado y próximos pasos

1. **Cargar cursos 2027 definitivos** en la tabla `cursos` (hoy la landing usa `cursos_2026.json` estático).
2. **Diferenciar permisos** `admin` vs `profesor` cuando se definan qué puede hacer cada rol.
3. **Retención de documentos**: definir plazo para borrar DNI/analíticos de Blobs tras la inscripción.
4. **Recuperación de contraseña**: los usuarios se crean por script o desde el panel (vista Usuarios); evaluar flujo de "olvidé mi contraseña" si hace falta.
5. **Protección de usuarios**: `DELETE /api/usuarios` no impide borrar el propio usuario ni al último admin; conviene agregar esa validación cuando se definan permisos por rol.
