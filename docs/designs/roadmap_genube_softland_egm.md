# Tormenta de Ideas & Roadmap EduManager CFP N° 413 (Guía EGM)

* **Institución:** U.Mu.Pla. · Centro de Formación Profesional N° 413
* **Fecha:** 2026-12-06
* **Inspiración funcional:** Genube + Softland Educación
* **Marco de evaluación:** Elephant-Goldfish Model (`elephant-goldfish-model`)

---

## 1. Resumen Ejecutivo

El objetivo es evolucionar **EduManager** (hoy un MVP en PHP + MySQL + Vite con ABM de alumnos, profesores, cursos, inscripciones, pagos, asistencias y la nueva **Landing Expo + Preinscripción 2027**) hacia una plataforma integral de gestión escolar adaptada a la realidad de un **CFP gratuito en Argentina** — tomando lo mejor de **Genube** y **Softland Educación** sin caer en sobreingeniería de ERP corporativo o colegios arancelados.

---

## 2. Mapa de Ideas desde Genube y Softland Educación

### Bloque A · Captación, Pre-matriculación y Legajo Digital (Expo → Febrero)
*Inspirado en: Pre-matriculación online (Genube) + Admisiones y legajos (Softland).*
1. **QR por taller en la Expo (`expo.html?curso=...`)**: Cada stand de la exposición (Gastronomía, Barbería, Python, Electricidad, etc.) tiene un QR impreso que abre la landing con ese curso ya preseleccionado.
2. **Modo "Preinscripción Express" vs. "Legajo Completo"**: Capturar primero los datos mínimos (Nombre, DNI, WhatsApp, Curso) en 30 segundos y enviar/mostrar un enlace único para subir fotos del DNI y analítico desde casa si no los tienen encima en la Expo.
3. **Semáforo de documentación y requisitos**: Validar automáticamente en secretaría si el aspirante cumple edad (>17 años), nivel de estudios (Primario vs. Secundario) y correlatividad previa (ej. *Especialización en Barbería* requiere *Peluquero/a*; *Electricista Industrial* requiere *Electricista en Inmuebles*).
4. **Conversión 1-clic en Febrero (23/02 al 06/03)**: Buscar por DNI o código `PRE-2027-XXXX` cuando la persona llega presencialmente por orden de llegada y transformar la preinscripción en inscripción definitiva en el curso/comisión correspondiente.

### Bloque B · Gestión Académica, Correlatividades y Planillas Oficiales
*Inspirado en: Carga de notas, planillas oficiales y seguimiento de trayectoria (Genube) + Planes de estudio (Softland).*
5. **Motor de Trayectos y Correlatividades**: Modelar en MySQL los prerrequisitos entre cursos (ej. *Peluquero/a* → *Colorista y Peinador/a*; *Python 90 hs* → *Python Avanzado para Ciencia de Datos* / *Base de Datos*; *Electricista en Inmuebles* → *Domótica* / *Industrial*).
6. **Grilla de Aulas y Conflictos Horarios**: Vista visual Turno Mañana / Turno Noche por Aula (como la grilla del CSV: Aulas 2 a 16 + Taller Enfrente) que alerte automáticamente si se superponen dos cursos en la misma aula o con el mismo instructor.
7. **Asistencia desde el celular del instructor + Alertas Tempranas (Genube)**:
   - Rol `instructor` simplificado para tomar asistencia diaria desde el teléfono en 1 minuto.
   - **Alerta temprana de deserción**: si un alumno acumula 2 o 3 inasistencias seguidas (crítico en CFP donde se pierde la regularidad), disparar aviso en el tablero y botón directo para contactar por WhatsApp.
8. **Generador de Planillas Oficiales y Certificados / Constancias**: Exportar desde EduManager las planillas de asistencia mensual, actas de aprobación y constancias de alumno regular en PDF/Excel listas para presentar.

### Bloque C · Comunicación Institucional y Portal del Alumno
*Inspirado en: Reemplazo del cuaderno de comunicaciones y alertas directas (Genube).*
9. **Avisos por Curso / Turno + WhatsApp Link**: Plantillas con un clic para enviar recordatorios de inicio de clases, cambio de aula, materiales necesarios para la primera práctica o avisos de febrero.
10. **Consulta de estado por DNI**: Una pantalla pública simple donde el preinscripto ingresa su DNI y fecha de nacimiento para ver si su documentación ya fue aprobada o si le falta entregar fotocopia en febrero.

### Bloque D · Administración Financiera (Adaptada a CFP Gratuito)
*Inspirado en: Cobranzas, morosidad y sueldos (Genube / Softland).*
11. **Cooperadora / Bonos Contribución / Materiales (Opcional)**: Aunque los cursos son gratuitos, muchos CFP gestionan bonos de cooperadora voluntaria o fondos de insumos por taller (gastronomía, estética, soldadura). Mantener el módulo `pagos` renombrable a **Cooperadora e Insumos** con reportes por taller.

---

## 3. Análisis Crítico con los Lentes Goldfish (`elephant-goldfish-model`)

### 1. Contrarian / YAGNI (`egm-zoom-out`) — ¿Qué NO construir todavía?
* **Facturación electrónica AFIP y Liquidación de Sueldos (Genube / Softland)**: En un CFP público/comunitario argentino, los cursos son gratuitos y los haberes docentes los liquida la provincia/organismo correspondiente. Construir facturación electrónica o liquidación de sueldos agrega enorme complejidad legal/contable con **cero retorno** para el CFP. *Decisión: fuera de alcance.*
* **Apps nativas Android/iOS separadas (Genube)**: Mantener dos tiendas y apps nativas duplica/triplica el mantenimiento. Una **web responsive (PWA)** sobre el mismo stack HTML/JS/PHP cubre celular y PC al 100%.

### 2. Diseño, Seguridad y Costos (`egm-design`) — Puntos ciegos críticos
* **Riesgo Bloqueante — Privacidad de DNI y Analíticos**: Hoy `uploads/preinscripciones/` es una carpeta pública dentro de `htdocs` y `api/preinscripciones_api.php` no exige sesión de administrador en `GET`/`PUT`/`DELETE`. **Antes de usar en producción real o exponerlo a internet**, hay que:
  1. Agregar **login/sesión PHP** para el panel administrativo (`alumnos`, `preinscripciones`, `pagos`).
  2. Guardar copias de DNI/analíticos fuera del webroot o bloquear acceso directo con `.htaccess` (`Deny from all`) y servirlos únicamente mediante un endpoint autenticado (`api/ver_documento.php?id=...`).
* **Saturación en la Expo**: Si 40 personas suben fotos de 6 MB al mismo tiempo con mala señal en la Expo, el envío puede fallar. Conviene comprimir imágenes en el navegador (Canvas a max 1600px JPEG ~300 KB) antes de enviarlas al PHP.

### 3. Comprensión y UX (`egm-comprehension`)
* **Expectativa de vacante vs. Orden de llegada**: Si alguien se "preinscribe" en la Expo puede creer que ya tiene el banco asegurado. La UX debe dejar clarísimo en hero, requisitos y comprobante que la preinscripción **adelanta el legajo**, pero la inscripción definitiva es **presencial del 23/02 al 06/03 por orden de llegada**.
* **Sincronía entre `cursos_2026.json` y MySQL (`cursos`)**: Hoy la landing lee `data/cursos_2026.json` (rápido y seguro para mostrar la grilla de este año como referencia) mientras el panel usa la tabla `cursos`. En el siguiente paso conviene unificarlos importando los 38 trayectos a la tabla `cursos` (agregando columnas `familia`, `turno`, `requisitos`, `activo_expo`).

### 4. Catalizador Inventivo / TRIZ (`egm-inventive-catalyst`) — Contradicciones resueltas
1. **Contradicción 1 (Expo móvil vs. Legajo completo):**
   * *Conflicto:* Cuantos más datos y fotos pedimos en la Expo, más gente abandona el formulario en el celular; si pedimos pocos datos, en febrero vuelve la fila lenta cargando todo de cero.
   * *Patrón TRIZ (**Segmentación + Acción Preliminar**):* Dividir la captura en dos tiempos: **en la Expo** solo lo indispensable + fotos opcionales; con el comprobante `PRE-2027-XXXX` el interesado puede completar sus fotos más tarde y, en febrero, secretaría solo busca el DNI y confirma la vacante en 10 segundos.
2. **Contradicción 2 (Orden de llegada presencial vs. Control de correlatividades/requisitos):**
   * *Conflicto:* En los 10 días de inscripción presencial (23/02 al 06/03) no hay tiempo para revisar manualmente certificados previos de cada persona en la fila.
   * *Patrón TRIZ (**Acción Previa / Beforehand Cushioning**):* Quien ya subió su analítico/certificado en la Expo llega con estado `revisada` (apto verificado antes del 23/02), reduciendo a la mitad el tiempo de atención en mesa.

---

## 4. Objetivos vs. No-Objetivos (Próxima Etapa)

* **Objetivos (In-Scope — Próximos pasos recomendados):**
  1. **Seguridad básica inmediata:** Login de secretaría/directivos en PHP + protección de `uploads/preinscripciones/` con `.htaccess`.
  2. **QR por curso + parámetro `?curso=` en `expo.html`** para carteles de la Expo de la semana que viene.
  3. **Compresión automática de fotos DNI/Analítico en cliente** (de 5 MB a ~300 KB antes de subir).
  4. **Importador de la grilla 2026/2027 a MySQL** + vista visual de **Grilla de Aulas por Turno** (Mañana / Noche) sin choques horarios.
  5. **Alertas tempranas de inasistencias** y **planillas imprimibles / exportables** para instructores.
* **No-Objetivos (Out-of-Scope):**
  * Facturación AFIP, liquidación de sueldos docentes, apps nativas iOS/Android o pasarelas de pago online.

---

## 5. Decisiones pendientes para continuar con EGM

1. **Acceso en la Expo:** ¿La landing va a estar en una PC/tablet local en el acto con Wi-Fi local (XAMPP) o la vamos a publicar en un hosting/túnel para que el público entre desde su propio celular?
2. **Control de privacidad:** ¿Querés que agreguemos ya el sistema de usuario/contraseña para entrar a EduManager y proteger las fotos de DNI?
3. **Importación a MySQL:** ¿Querés cargar estos 38 cursos + instructores directamente en la tabla `cursos` y `profesores` de EduManager para administrarlos desde el panel?
