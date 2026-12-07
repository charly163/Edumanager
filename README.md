# EduManager — CFP N° 413 (U.Mu.Pla.)

Plataforma integral de gestión académica y administrativa para el **Centro de Formación Profesional N° 413 — Unión de Mujeres Platenses (La Plata)**, compuesta por:
1. **Panel Administrativo (SPA en TypeScript + Vite + PHP/MySQL):** gestión de alumnos (incluye importación masiva desde Excel), profesores, cursos (con horarios, aulas y planificación PDF), inscripciones, pagos, asistencias y preinscripciones de la Expo.
2. **Landing Pública de Expo & Preinscripción (`expo.html`):** catálogo filtrable de cursos por familia profesional y turno, grilla de días/horarios y ficha de preinscripción con carga digital de DNI (frente/dorso) y analítico/certificado.

---

## 🧭 Guía rápida para desarrolladores e IAs

### Stack Tecnológico
- **Frontend Admin:** TypeScript vanilla + Vite (`index.html`, `index.tsx`, `index.css`), `xlsx` para importación Excel, Bootstrap Icons.
- **Landing Pública Expo:** HTML5 + CSS3 + JavaScript vanilla (`expo.html`, `css/expo.css`, `js/expo.js`, `data/cursos_2026.json`). Funciona directo bajo Apache/XAMPP **y** en hosting estático (Netlify) gracias al fallback automático a **Netlify Forms**.
- **Backend:** PHP 7.4+ / 8.x (`api/*.php`) con PDO.
- **Base de Datos:** MySQL / MariaDB (`database.sql`, base `edumanager`).

### Mapa de Archivos Clave
```text
edumanager/
├── index.html                  # Shell del panel admin (requiere Vite en dev)
├── index.tsx                   # Lógica completa del panel admin (SPA)
├── index.css                   # Estilos del panel admin
├── vite.config.ts              # Proxy /api -> http://localhost/edumanager
├── expo.html                   # Landing pública Expo & Preinscripción (funciona directo en XAMPP y Netlify)
├── css/expo.css                # Estilos de la landing (paleta #FFFBF0, #F5F0E1, #6B7363, #FFE55E, #A5C914)
├── js/expo.js                  # Filtros, selección de curso, envío a PHP API o fallback Netlify Forms
├── data/cursos_2026.json       # Catálogo de referencia (39 trayectos en 12 familias profesionales)
├── assets/logo-cfp413.jpg      # Logo institucional y favicon
├── database.sql                # Esquema completo MySQL (incluye tabla preinscripciones)
├── api/
│   ├── db_config.php           # Conexión PDO a MySQL (host=localhost, db=edumanager, user=root)
│   ├── alumnos_api.php         # CRUD alumnos + importación masiva desde Excel
│   ├── profesores_api.php      # CRUD profesores
│   ├── cursos_api.php          # CRUD cursos
│   ├── inscripciones_api.php   # CRUD inscripciones
│   ├── pagos_api.php           # CRUD pagos
│   ├── asistencias_api.php     # Registro e historial de asistencias
│   ├── preinscripciones_api.php# GET/POST(multipart)/PUT(convertir_alumno)/DELETE + ?stats=1
│   └── upload_api.php          # Subida de PDFs de planificación de cursos
├── uploads/
│   └── preinscripciones/       # Copias digitales de DNI frente, dorso y analítico
└── docs/designs/
    └── roadmap_genube_softland_egm.md  # Tormenta de ideas y análisis EGM (Genube/Softland)
```

---

## 🚀 Cómo ejecutarlo en local (XAMPP + Vite)

1. **Base de datos:**
   - Iniciá **Apache** y **MySQL** en XAMPP.
   - En phpMyAdmin, creá la base `edumanager` e importá `database.sql`.
2. **Landing Expo (sin Vite):**
   - Abrí directamente `http://localhost/edumanager/expo.html`
3. **Panel Administrativo (con Vite):**
   - Instalá dependencias (solo la primera vez):
     ```bash
     npm install
     ```
   - Iniciá el servidor de desarrollo:
     ```bash
     npm run dev
     ```
   - Abrí `http://localhost:5173/` (el proxy en `vite.config.ts` redirige `/api` hacia `http://localhost/edumanager`).

---

## 🌐 Despliegue en Netlify (`cfp413.netlify.app`)

- **Qué funciona en Netlify:** La landing pública (`expo.html`), `css/expo.css`, `js/expo.js`, `assets/logo-cfp413.jpg` y `data/cursos_2026.json`. Al enviarse el formulario desde `*.netlify.app`, `js/expo.js` detecta que no hay backend PHP y envía la preinscripción (incluyendo archivos adjuntos) automáticamente a **Netlify Forms** (`name="preinscripcion-expo"`, `data-netlify="true"`).
- **Qué NO funciona en Netlify:** Los endpoints `api/*.php` y MySQL (Netlify es hosting estático; el panel admin completo requiere un servidor con PHP + MySQL como XAMPP o un hosting PHP).

---

## 🗄️ API PHP de Preinscripciones (`api/preinscripciones_api.php`)

- `GET` — Lista preinscripciones (filtros opcionales `?estado=`, `?curso=`, `?dni=`).
- `GET ?stats=1` — Devuelve cantidad de preinscriptos por curso.
- `POST` — Recibe `multipart/form-data` (o JSON) con datos personales y archivos opcionales `dni_frente`, `dni_dorso`, `analitico` (JPG/PNG/WEBP/PDF, máx. 8 MB). Valida duplicados por `(dni, curso_nombre)` y devuelve `comprobante: "PRE-2027-XXXX"`.
- `PUT` — Actualiza `estado` (`pendiente`, `revisada`, `confirmada`, `en_lista_espera`, `descartada`) y `observaciones`. Con `action: "convertir_alumno"`, migra al postulante a la tabla `alumnos`.
- `DELETE` — Elimina una preinscripción por `id_preinscripcion`.

---

## 📌 Próximos pasos pendientes (ver `docs/designs/roadmap_genube_softland_egm.md`)

1. **Seguridad (antes de exponer PHP a internet):** Agregar login/sesión PHP para el panel admin y proteger `uploads/preinscripciones/` con `.htaccess` + endpoint autenticado de lectura.
2. **QR por stand en la Expo:** Soportar parámetro `?curso=` en `expo.html` para preseleccionar el taller al escanear un QR.
3. **Carga definitiva de cursos 2027 en MySQL:** Migrar los cursos definitivos desde `data/cursos_2026.json` a la tabla `cursos` cuando se confirmen las vacantes.
