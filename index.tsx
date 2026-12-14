import * as XLSX from 'xlsx';

// --- Interfaces ---
interface Student {
    id_alumno: number;
    nombre: string;
    apellido: string;
    dni: string;
    cuil?: string;
    sexo?: string;
    correo_electronico: string;
    telefono?: string;
    domicilio?: string;
    localidad?: string;
    fecha_nacimiento?: string;
    lugar_nacimiento?: string;
    nacionalidad?: string;
    nivel_estudios?: string;
    fecha_creacion: string;
}

interface Teacher {
    id_profesor: number;
    nombre: string;
    apellido: string;
    especialidad?: string;
    correo_electronico: string;
    telefono?: string;
}

interface Course {
    id_curso: number;
    nro_curso?: string;
    anio?: number;
    nombre: string;
    descripcion?: string;
    id_profesor_asignado?: number;
    capacidad: number;
    aula?: string;
    dias_horarios?: string;
    planificacion_pdf_url?: string;
    profesor_nombre?: string;
    profesor_apellido?: string;
    cantidad_alumnos?: number;
}

interface Inscripcion {
    id_inscripcion: number;
    id_alumno: number;
    id_curso: number;
    fecha_inscripcion: string;
    estado: 'activa' | 'completada' | 'cancelada';
    observaciones?: string;
    alumno_nombre: string;
    alumno_apellido: string;
    alumno_dni: string;
    curso_nombre: string;
}

interface Pago {
    id_pago: number;
    id_alumno: number;
    id_curso?: number;
    monto: number;
    concepto: string;
    fecha_pago: string;
    metodo_pago: 'efectivo' | 'transferencia' | 'tarjeta' | 'otro';
    estado: 'pendiente' | 'pagado' | 'vencido';
    observaciones?: string;
    alumno_nombre: string;
    alumno_apellido: string;
    alumno_dni: string;
    curso_nombre?: string;
    nro_curso?: string;
}

interface Asistencia {
    id_asistencia?: number;
    id_alumno: number;
    id_curso: number;
    fecha: string;
    estado: 'presente' | 'ausente' | 'justificado';
    observaciones?: string;
    alumno_nombre?: string;
    alumno_apellido?: string;
    alumno_dni?: string;
    curso_nombre?: string;
}

interface AsistenciaAlumno {
    id_alumno: number;
    nombre: string;
    apellido: string;
    dni: string;
    estado: 'presente' | 'ausente' | 'justificado';
    observaciones?: string;
    id_asistencia?: number;
}

interface AsistenciaResumen {
    fecha: string;
    total: number;
    presentes: number;
    ausentes: number;
    justificados: number;
}

interface Usuario {
    id_usuario: number;
    usuario: string;
    nombre: string;
    rol: 'admin' | 'profesor';
    fecha_creacion: string;
}

interface Preinscripcion {
    id_preinscripcion: number;
    nombre: string;
    apellido: string;
    dni: string;
    cuil?: string;
    sexo?: string;
    correo_electronico: string;
    telefono: string;
    domicilio?: string;
    localidad?: string;
    fecha_nacimiento?: string;
    nivel_estudios?: string;
    curso_codigo?: string;
    curso_nombre: string;
    familia_profesional?: string;
    turno_preferido?: string;
    dias_horarios?: string;
    dni_frente_url?: string;
    dni_dorso_url?: string;
    analitico_url?: string;
    token_subida_docs?: string;
    observaciones?: string;
    estado: 'pendiente' | 'revisada' | 'confirmada' | 'en_lista_espera' | 'descartada';
    id_alumno_convertido?: number;
    fecha_creacion: string;
}

interface SearchResult {
    type: 'student' | 'teacher' | 'course' | 'enrollment' | 'preenrollment';
    id: number;
    label: string;
    subtitle: string;
    viewId: string;
}

interface NavItem {
    id: string;
    label: string;
    icon: string;
    isFooter?: boolean;
}

// --- App State ---
let students: Student[] = [];
let teachers: Teacher[] = [];
let courses: Course[] = [];
let inscripciones: Inscripcion[] = [];
let pagos: Pago[] = [];
let preinscripciones: Preinscripcion[] = [];

const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Panel de Control', icon: 'bi-grid-1x2-fill' },
    { id: 'preenrollments', label: 'Preinscripciones Expo', icon: 'bi-stars' },
    { id: 'students', label: 'Alumnos', icon: 'bi-people-fill' },
    { id: 'teachers', label: 'Profesores', icon: 'bi-person-badge-fill' },
    { id: 'courses', label: 'Cursos', icon: 'bi-book-fill' },
    { id: 'enrollments', label: 'Inscripciones', icon: 'bi-card-checklist' },
    { id: 'payments', label: 'Pagos', icon: 'bi-credit-card-fill' },
    { id: 'attendance', label: 'Asistencia', icon: 'bi-clipboard2-check-fill' },
    { id: 'users', label: 'Usuarios', icon: 'bi-person-workspace' },
    { id: 'help', label: 'Ayuda y Documentación', icon: 'bi-question-circle-fill', isFooter: true },
    { id: 'settings', label: 'Configuración', icon: 'bi-gear-fill', isFooter: true },
];

const viewDisplayNames: { [key: string]: string } = {
    dashboard: 'Panel de Control',
    preenrollments: 'Preinscripciones Expo 2027',
    students: 'Alumnos',
    teachers: 'Profesores',
    courses: 'Cursos',
    enrollments: 'Inscripciones',
    payments: 'Pagos',
    attendance: 'Asistencia',
    users: 'Usuarios',
    help: 'Ayuda y Documentación',
    settings: 'Configuración',
};

let asistencias: Asistencia[] = [];
let users: Usuario[] = [];

let currentView: string = 'dashboard';
let attendanceSubView: 'tomar' | 'historial' = 'tomar';
let pagosSubView: 'lista' | 'estadisticas' | 'cursos' = 'lista';

const appContainer = document.getElementById('app-container') as HTMLElement;
const appNav = document.getElementById('app-nav') as HTMLElement;
const appContent = document.getElementById('app-content') as HTMLElement;
const modalOverlay = document.getElementById('modal-overlay') as HTMLElement;
const modalTitleEl = document.getElementById('modal-title') as HTMLElement;
const modalBodyEl = document.getElementById('modal-body') as HTMLElement;
const modalFooterEl = document.getElementById('modal-footer') as HTMLElement;
const modalCloseButton = document.getElementById('modal-close-button') as HTMLButtonElement;
const sidebarToggleButton = document.getElementById('sidebar-toggle-button') as HTMLButtonElement | null;

let sidebarHidden = false;

function applySidebarState() {
    appContainer?.classList.toggle('sidebar-hidden', sidebarHidden);
    if (sidebarToggleButton) {
        const label = sidebarHidden ? 'Mostrar menú' : 'Ocultar menú';
        sidebarToggleButton.title = label;
        sidebarToggleButton.setAttribute('aria-label', label);
    }
}

function toggleSidebar() {
    sidebarHidden = !sidebarHidden;
    try { localStorage.setItem('edumanager-sidebar-hidden', sidebarHidden ? '1' : '0'); } catch (_) {}
    applySidebarState();
}

// --- Navigation ---
function renderNav() {
    if (!appNav) return;
    const mainNavUl = appNav.querySelector('ul')!;
    const footerNavDiv = appNav.querySelector('.nav-footer')!;
    mainNavUl.innerHTML = '';
    footerNavDiv.innerHTML = '';
    const footerUl = document.createElement('ul');
    navItems.forEach(item => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.id = `nav-${item.id}`;
        a.innerHTML = `<i class="bi ${item.icon}"></i> ${item.label}`;
        if (item.id === currentView) a.classList.add('active');
        a.addEventListener('click', (e) => { e.preventDefault(); navigateTo(item.id); });
        li.appendChild(a);
        if (item.isFooter) footerUl.appendChild(li);
        else mainNavUl.appendChild(li);
    });
    footerNavDiv.appendChild(footerUl);
}

async function navigateTo(viewId: string) {
    currentView = viewId;
    renderNav();
    await renderContent();
}

async function renderContent() {
    if (!appContent) return;
    appContent.innerHTML = '';
    switch (currentView) {
        case 'dashboard': await renderDashboardView(); break;
        case 'preenrollments': await renderPreinscripcionesView(); break;
        case 'students': await renderStudentsView(); break;
        case 'teachers': await renderTeachersView(); break;
        case 'courses': await renderCoursesView(); break;
        case 'enrollments': await renderInscripcionesView(); break;
        case 'payments': await renderPagosView(); break;
        case 'attendance': await renderAsistenciaView(); break;
        case 'users': await renderUsersView(); break;
        default:
            const name = viewDisplayNames[currentView] || currentView;
            appContent.innerHTML = `
                <div class="content-header"><h2>${name}</h2></div>
                <div class="empty-state">
                    <i class="bi bi-tools" style="font-size:3rem; color: var(--text-muted);"></i>
                    <p style="color:var(--text-muted); margin-top:1rem;">Este módulo estará disponible próximamente.</p>
                </div>`;
    }
}

// --- Modal System ---
function showModal(title: string, bodyContent: string, footerButtons: { text: string, class: string, action: () => void }[]) {
    if (!modalOverlay || !modalTitleEl || !modalBodyEl || !modalFooterEl) return;
    modalTitleEl.textContent = title;
    modalBodyEl.innerHTML = bodyContent;
    modalFooterEl.innerHTML = '';
    footerButtons.forEach(btnInfo => {
        const button = document.createElement('button');
        button.className = `button ${btnInfo.class}`;
        button.textContent = btnInfo.text;
        button.onclick = btnInfo.action;
        modalFooterEl.appendChild(button);
    });
    modalOverlay.classList.remove('hidden');
    const firstFocusable = modalBodyEl.querySelector('input:not([disabled]), button, select, textarea, a[href]') as HTMLElement;
    if (firstFocusable) firstFocusable.focus();
}

function hideModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.add('hidden');
}

// ======================================================
// AUTENTICACIÓN (login con cookie de sesión)
// ======================================================
interface SessionUser {
    usuario: string;
    nombre?: string;
    rol: 'admin' | 'profesor';
}

let currentUser: SessionUser | null = null;
let authenticated = false;

async function checkAuth(): Promise<boolean> {
    try {
        const res = await fetch('api/auth/me');
        if (res.ok) {
            currentUser = await res.json();
            return true;
        }
    } catch (e) { /* sin conexión */ }
    currentUser = null;
    return false;
}

function setLoginMode(on: boolean) {
    appContainer?.classList.toggle('login-mode', on);
    if (appNav) appNav.style.display = on ? 'none' : '';
}

function renderLoginView(errorMsg?: string) {
    setLoginMode(true);
    if (!appContent) return;
    appContent.innerHTML = `
        <div class="login-wrapper">
            <div class="login-card">
                <img src="/assets/logo-cfp413.jpg" alt="Logo CFP 413" class="login-logo">
                <h2>EduManager · CFP N° 413</h2>
                <p class="login-sub">Iniciá sesión para acceder al panel</p>
                ${errorMsg ? `<div class="login-error">${errorMsg}</div>` : ''}
                <form id="login-form" class="login-form">
                    <div class="form-group">
                        <label for="login-usuario">Usuario</label>
                        <input type="text" id="login-usuario" autocomplete="username" required>
                    </div>
                    <div class="form-group">
                        <label for="login-password">Contraseña</label>
                        <input type="password" id="login-password" autocomplete="current-password" required>
                    </div>
                    <button type="submit" class="button button-primary login-submit">Ingresar</button>
                </form>
                <p class="login-footer">
                    <a href="expo.html" target="_blank">Ver landing pública Expo →</a>
                    <span id="register-link-container"></span>
                </p>
            </div>
        </div>`;
    const form = document.getElementById('login-form') as HTMLFormElement;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
        btn.disabled = true;
        btn.textContent = 'Verificando...';
        try {
            const res = await fetch('api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    usuario: (document.getElementById('login-usuario') as HTMLInputElement).value,
                    password: (document.getElementById('login-password') as HTMLInputElement).value,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                currentUser = data;
                authenticated = true;
                enterApp();
            } else {
                renderLoginView(data.error || 'No se pudo iniciar sesión.');
            }
        } catch (err) {
            renderLoginView('Error de conexión con el servidor.');
        }
    });

    // Verificar si hay usuarios para mostrar opción de registro
    fetch('api/auth/check-users')
        .then(r => r.ok ? r.json() : { hasUsers: true })
        .then(data => {
            const container = document.getElementById('register-link-container');
            if (container && !data.hasUsers) {
                container.innerHTML = ` &nbsp;·&nbsp; <a href="#" id="register-link">Crear usuario admin</a>`;
                const link = document.getElementById('register-link');
                if (link) {
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        renderRegisterView();
                    });
                }
            }
        })
        .catch(() => {});
}

function renderRegisterView(errorMsg?: string) {
    setLoginMode(true);
    if (!appContent) return;
    appContent.innerHTML = `
        <div class="login-wrapper">
            <div class="login-card">
                <img src="/assets/logo-cfp413.jpg" alt="Logo CFP 413" class="login-logo">
                <h2>Crear usuario admin</h2>
                <p class="login-sub">Configuración inicial del panel</p>
                ${errorMsg ? `<div class="login-error">${errorMsg}</div>` : ''}
                <form id="register-form" class="login-form">
                    <div class="form-group">
                        <label for="reg-usuario">Usuario (login)</label>
                        <input type="text" id="reg-usuario" autocomplete="username" required>
                    </div>
                    <div class="form-group">
                        <label for="reg-nombre">Nombre completo</label>
                        <input type="text" id="reg-nombre" required>
                    </div>
                    <div class="form-group">
                        <label for="reg-password">Contraseña</label>
                        <input type="password" id="reg-password" autocomplete="new-password" required>
                    </div>
                    <div class="form-group">
                        <label for="reg-password2">Confirmar contraseña</label>
                        <input type="password" id="reg-password2" autocomplete="new-password" required>
                    </div>
                    <button type="submit" class="button button-primary login-submit">Crear usuario</button>
                </form>
                <p class="login-footer"><a href="#" id="back-to-login">Volver al login</a></p>
            </div>
        </div>`;
    const form = document.getElementById('register-form') as HTMLFormElement;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
        btn.disabled = true;
        btn.textContent = 'Creando...';
        try {
            const usuario = (document.getElementById('reg-usuario') as HTMLInputElement).value.trim();
            const nombre = (document.getElementById('reg-nombre') as HTMLInputElement).value.trim();
            const password = (document.getElementById('reg-password') as HTMLInputElement).value;
            const password2 = (document.getElementById('reg-password2') as HTMLInputElement).value;
            if (password !== password2) {
                renderRegisterView('Las contraseñas no coinciden.');
                return;
            }
            if (password.length < 6) {
                renderRegisterView('La contraseña debe tener al menos 6 caracteres.');
                return;
            }
            const res = await fetch('api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario, nombre, password }),
            });
            const data = await res.json();
            if (res.ok) {
                currentUser = data;
                authenticated = true;
                enterApp();
            } else {
                renderRegisterView(data.error || 'No se pudo crear el usuario.');
            }
        } catch (err) {
            renderRegisterView('Error de conexión con el servidor.');
        }
    });
    const backLink = document.getElementById('back-to-login');
    if (backLink) {
        backLink.addEventListener('click', (e) => {
            e.preventDefault();
            renderLoginView();
        });
    }
}

function enterApp() {
    authenticated = true;
    setLoginMode(false);
    const userBtn = document.getElementById('user-menu-button');
    if (userBtn && currentUser) userBtn.title = `Sesión: ${currentUser.nombre || currentUser.usuario} (${currentUser.rol})`;
    renderNav();
    renderContent();
}

async function logout() {
    try { await fetch('api/auth/logout', { method: 'POST' }); } catch (e) { /* noop */ }
    currentUser = null;
    authenticated = false;
    location.reload();
}

// Intercepta respuestas 401 de la API para volver al login si la sesión expiró.
const _origFetch = window.fetch.bind(window);
window.fetch = async (...args: Parameters<typeof fetch>) => {
    const res = await _origFetch(...args);
    const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request)?.url || '';
    if (res.status === 401 && url.includes('api/') && !url.includes('api/auth/')) {
        authenticated = false;
        renderLoginView('Tu sesión expiró. Iniciá sesión nuevamente.');
    }
    return res;
};

// ======================================================
// DASHBOARD
// ======================================================
async function renderDashboardView() {
    appContent.innerHTML = '<p>Cargando datos...</p>';
    try {
        const [sRes, tRes, cRes, iRes, pRes, preRes] = await Promise.all([
            fetch('api/alumnos'),
            fetch('api/profesores'),
            fetch('api/cursos'),
            fetch('api/inscripciones'),
            fetch('api/pagos'),
            fetch('api/preinscripciones'),
        ]);
        students = sRes.ok ? await sRes.json() : [];
        teachers = tRes.ok ? await tRes.json() : [];
        courses = cRes.ok ? await cRes.json() : [];
        inscripciones = iRes.ok ? await iRes.json() : [];
        pagos = pRes.ok ? await pRes.json() : [];
        preinscripciones = preRes.ok ? await preRes.json() : [];
        const aRes = await fetch('api/asistencias');
        asistencias = aRes.ok ? await aRes.json() : [];
    } catch (e) {
        students = []; teachers = []; courses = []; inscripciones = []; pagos = []; asistencias = []; preinscripciones = [];
    }

    appContent.innerHTML = `
        <div class="content-header">
            <h2>Panel de Control</h2>
            <a href="expo.html" target="_blank" class="button button-primary" style="text-decoration:none;"><i class="bi bi-stars"></i> Ver Landing Expo</a>
        </div>
        <div class="stats-grid">
            <div class="stat-card" onclick="window.navigateTo('preenrollments')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #6B7363, #A5C914);"><i class="bi bi-stars"></i></div>
                <div class="stat-info">
                    <span class="stat-value">${preinscripciones.length}</span>
                    <span class="stat-label">Preinscriptos Expo</span>
                </div>
            </div>
            <div class="stat-card" onclick="window.navigateTo('students')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #555D4E, #6B7363);"><i class="bi bi-people-fill"></i></div>
                <div class="stat-info">
                    <span class="stat-value">${students.length}</span>
                    <span class="stat-label">Alumnos</span>
                </div>
            </div>
            <div class="stat-card" onclick="window.navigateTo('teachers')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #6B7363, #C3D1B0);"><i class="bi bi-person-badge-fill"></i></div>
                <div class="stat-info">
                    <span class="stat-value">${teachers.length}</span>
                    <span class="stat-label">Profesores</span>
                </div>
            </div>
            <div class="stat-card" onclick="window.navigateTo('courses')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #2A3024, #6B7363);"><i class="bi bi-book-fill"></i></div>
                <div class="stat-info">
                    <span class="stat-value">${courses.length}</span>
                    <span class="stat-label">Cursos</span>
                </div>
            </div>
            <div class="stat-card" onclick="window.navigateTo('enrollments')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #A5C914, #6B7363);"><i class="bi bi-card-checklist"></i></div>
                <div class="stat-info">
                    <span class="stat-value">${inscripciones.length}</span>
                    <span class="stat-label">Inscripciones</span>
                </div>
            </div>
            <div class="stat-card" onclick="window.navigateTo('payments')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #FFE55E, #A5C914); color:#2A3024;"><i class="bi bi-credit-card-fill"></i></div>
                <div class="stat-info">
                    <span class="stat-value">$${pagos.filter(p=>p.estado==='pagado').reduce((s,p)=>s+Number(p.monto),0).toLocaleString('es-AR')}</span>
                    <span class="stat-label">Total Cobrado</span>
                </div>
            </div>
            <div class="stat-card" onclick="window.navigateTo('attendance')" style="cursor:pointer">
                <div class="stat-icon" style="background: linear-gradient(135deg, #555D4E, #A5C914);"><i class="bi bi-clipboard2-check-fill"></i></div>
                <div class="stat-info">
                    <span class="stat-value">${(() => {
                        const today = new Date().toISOString().split('T')[0];
                        const todayAtt = asistencias.filter(a => a.fecha === today);
                        if (todayAtt.length === 0) return '0%';
                        const percent = Math.round((todayAtt.filter(a => a.estado === 'presente').length / todayAtt.length) * 100);
                        return percent + '%';
                    })()}</span>
                    <span class="stat-label">Asistencia Hoy</span>
                </div>
            </div>
        </div>
        <div class="dashboard-grid">
            <div class="dashboard-card">
                <h3><i class="bi bi-clock-history"></i> Últimos Alumnos Registrados</h3>
                ${students.length === 0
                    ? '<p style="color:var(--text-muted)">No hay alumnos registrados aún.</p>'
                    : `<table class="data-table">
                        <thead><tr><th>Nombre</th><th>DNI</th><th>Correo</th></tr></thead>
                        <tbody>
                        ${students.slice(-5).reverse().map(s => `
                            <tr>
                                <td>${s.nombre} ${s.apellido}</td>
                                <td>${s.dni}</td>
                                <td>${s.correo_electronico}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>`}
            </div>
            <div class="dashboard-card">
                <h3><i class="bi bi-book-fill"></i> Cursos Activos</h3>
                ${courses.length === 0
                    ? '<p style="color:var(--text-muted)">No hay cursos registrados aún.</p>'
                    : `<ul class="dashboard-list">
                        ${courses.map(c => `
                            <li>
                                <span class="dl-title">${c.nombre}</span>
                                <span class="dl-badge">Cap: ${c.capacidad}</span>
                            </li>`).join('')}
                    </ul>`}
            </div>
        </div>`;
}

// ======================================================
// PREINSCRIPCIONES EXPO
// ======================================================
async function fetchPreinscripciones() {
    const res = await fetch('api/preinscripciones');
    if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
    preinscripciones = await res.json();
}

async function renderPreinscripcionesView() {
    appContent.innerHTML = '<p>Cargando preinscripciones de la Expo...</p>';
    try {
        await fetchPreinscripciones();
    } catch (e) {
        appContent.innerHTML = `<div class="content-header"><h2>Preinscripciones Expo</h2></div><div class="error-message"><strong>Error al cargar preinscripciones.</strong></div>`;
        return;
    }

    appContent.innerHTML = `
        <div class="content-header">
            <h2>Preinscripciones Expo (Ciclo 2027)</h2>
            <div style="display:flex; gap:8px;">
                <a href="expo.html" target="_blank" class="button button-primary" style="text-decoration:none;"><i class="bi bi-box-arrow-up-right"></i> Abrir Landing Expo</a>
                <button class="button button-secondary" onclick="window.exportarPorCurso()"><i class="bi bi-file-earmark-excel"></i> Exportar por Curso</button>
            </div>
        </div>
        <div class="search-input-container" style="display:flex; gap:10px; align-items:center;">
            <i class="bi bi-search"></i>
            <input type="search" placeholder="Buscar por nombre, DNI o curso..." id="pre-search-input" style="flex:1;">
            <select id="pre-estado-filter" style="padding:8px 12px; border-radius:6px; border:1px solid var(--border-color);">
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="revisada">Documentación revisada</option>
                <option value="confirmada">Confirmada (Alumno)</option>
                <option value="en_lista_espera">Lista de espera</option>
                <option value="descartada">Descartada</option>
            </select>
        </div>
        <div id="preinscripciones-table-container"></div>
    `;

    const applyFilter = () => {
        const q = ((document.getElementById('pre-search-input') as HTMLInputElement)?.value || '').toLowerCase();
        const est = (document.getElementById('pre-estado-filter') as HTMLSelectElement)?.value || '';
        const filtered = preinscripciones.filter(p => {
            if (est && p.estado !== est) return false;
            if (!q) return true;
            return `${p.nombre} ${p.apellido} ${p.dni} ${p.curso_nombre}`.toLowerCase().includes(q);
        });
        renderPreinscripcionTable(filtered);
    };

    document.getElementById('pre-search-input')?.addEventListener('input', applyFilter);
    document.getElementById('pre-estado-filter')?.addEventListener('change', applyFilter);
    renderPreinscripcionTable(preinscripciones);
}

function renderPreinscripcionTable(data: Preinscripcion[]) {
    const container = document.getElementById('preinscripciones-table-container');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); margin-top:1rem;">Aún no hay preinscripciones registradas desde la Expo.</p>';
        return;
    }
    const badgeMap: Record<string, string> = {
        pendiente: 'badge-warning',
        revisada: 'badge-info',
        confirmada: 'badge-success',
        en_lista_espera: 'badge-secondary',
        descartada: 'badge-danger'
    };
    container.innerHTML = `
        <div class="table-scroll">
        <table class="data-table">
            <thead><tr><th>Postulante</th><th>DNI / Teléfono</th><th>Curso</th><th>Docs / Link</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
                ${data.map(p => {
                    const docsCount = [p.dni_frente_url, p.dni_dorso_url, p.analitico_url].filter(Boolean).length;
                    const uploadLink = p.token_subida_docs ? `${window.location.origin}/subir-docs.html?token=${p.token_subida_docs}` : '';
                    return `
                        <tr>
                            <td><strong>${p.apellido}, ${p.nombre}</strong><br><small class="text-muted">${p.correo_electronico}</small><br><small class="text-muted">PRE-${p.id_preinscripcion}</small></td>
                            <td>${p.dni}<br><small class="text-muted">${p.telefono}</small></td>
                            <td><strong>${p.curso_nombre}</strong><br><small class="text-muted">${p.dias_horarios || '-'}</small></td>
                            <td>
                                ${docsCount > 0 ? `<span class="badge badge-success">${docsCount}/3 adjuntos</span>` : '<span class="text-muted">Sin adjuntos</span>'}
                                ${uploadLink
                                    ? `<button class="button button-secondary" style="font-size:0.72rem; padding:3px 8px; margin-top:4px;" title="Copiar link de subida de documentos" onclick="window.copyUploadLink('${uploadLink}')"><i class="bi bi-link-45deg"></i> Copiar link</button>`
                                    : ''}
                            </td>
                            <td><span class="badge ${badgeMap[p.estado] || 'badge-info'}">${p.estado}</span></td>
                            <td class="actions-cell">
                                <a href="#" class="action-link action-link-info" title="Ver detalle" onclick="event.preventDefault(); window.viewPreinscripcion(${p.id_preinscripcion})"><i class="bi bi-eye"></i> Ver</a>
                                ${!p.id_alumno_convertido ? `<a href="#" class="action-link action-link-edit" title="Pasar a padrón de Alumnos" onclick="event.preventDefault(); window.convertirPreAlumno(${p.id_preinscripcion})"><i class="bi bi-person-check"></i></a>` : '<span class="text-muted" style="font-size:0.8rem;" title="Ya está en el padrón"><i class="bi bi-check2-circle"></i></span>'}
                                <a href="#" class="action-link action-link-danger" title="Eliminar preinscripción" onclick="event.preventDefault(); window.deletePreinscripcion(${p.id_preinscripcion})"><i class="bi bi-trash"></i></a>
                            </td>
                        </tr>`;
                }).join('')}
            </tbody>
        </table>
        </div>`;
}

(window as any).viewPreinscripcion = (id: number) => {
    const p = preinscripciones.find(x => x.id_preinscripcion === id);
    if (!p) return;
    const docLink = (label: string, url?: string) => url
        ? `<a href="${url}" target="_blank" class="button button-secondary" style="font-size:0.85rem; padding:6px 10px; text-decoration:none;"><i class="bi bi-file-earmark-arrow-down"></i> ${label}</a>`
        : `<span class="text-muted">${label}: No adjuntado</span>`;

    const body = `
        <div class="info-grid">
            <div class="info-item"><span class="info-label">Postulante</span><span class="info-value">${p.apellido}, ${p.nombre}</span></div>
            <div class="info-item"><span class="info-label">DNI / CUIL</span><span class="info-value">${p.dni} ${p.cuil ? '· ' + p.cuil : ''}</span></div>
            <div class="info-item"><span class="info-label">Teléfono</span><span class="info-value">${p.telefono}</span></div>
            <div class="info-item"><span class="info-label">Email</span><span class="info-value">${p.correo_electronico}</span></div>
            <div class="info-item"><span class="info-label">Domicilio / Localidad</span><span class="info-value">${p.domicilio || '-'} (${p.localidad || '-'})</span></div>
            <div class="info-item"><span class="info-label">Nivel de estudios</span><span class="info-value">${p.nivel_estudios || '-'}</span></div>
            <div class="info-item"><span class="info-label">Curso elegido</span><span class="info-value">${p.curso_nombre}</span></div>
            <div class="info-item"><span class="info-label">Días y horario</span><span class="info-value">${p.dias_horarios || '-'}</span></div>
        </div>
        <div style="margin-top:1rem; display:flex; flex-wrap:wrap; gap:8px;">
            ${docLink('DNI Frente', p.dni_frente_url)}
            ${docLink('DNI Dorso', p.dni_dorso_url)}
            ${docLink('Analítico / Certificado', p.analitico_url)}
        </div>
        <div class="form-group" style="margin-top:1rem;">
            <label for="pre-modal-estado">Estado</label>
            <select id="pre-modal-estado">
                ${['pendiente', 'revisada', 'confirmada', 'en_lista_espera', 'descartada'].map(e => `<option value="${e}" ${p.estado === e ? 'selected' : ''}>${e}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label for="pre-modal-obs">Observaciones</label>
            <textarea id="pre-modal-obs" rows="2">${p.observaciones || ''}</textarea>
        </div>
    `;
    showModal(`Preinscripción PRE-${p.id_preinscripcion}`, body, [
        { text: 'Cerrar', class: 'button-secondary', action: hideModal },
        {
            text: 'Guardar estado',
            class: 'button-primary',
            action: async () => {
                const estado = (document.getElementById('pre-modal-estado') as HTMLSelectElement).value;
                const observaciones = (document.getElementById('pre-modal-obs') as HTMLTextAreaElement).value;
                const res = await fetch('api/preinscripciones', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id_preinscripcion: id, estado, observaciones })
                });
                if (res.ok) { hideModal(); await renderPreinscripcionesView(); }
                else { const err = await res.json(); alert(err.error || 'Error al actualizar'); }
            }
        }
    ]);
};

(window as any).convertirPreAlumno = async (id: number) => {
    if (!confirm('¿Pasar este preinscripto al padrón oficial de Alumnos?')) return;
    const res = await fetch('api/preinscripciones', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_preinscripcion: id, action: 'convertir_alumno' })
    });
    const r = await res.json();
    alert(r.message || r.error);
    if (res.ok) await renderPreinscripcionesView();
};

(window as any).copyUploadLink = (link: string) => {
    navigator.clipboard.writeText(link).then(() => {
        alert('Link copiado al portapapeles.');
    }).catch(() => {
        alert('No se pudo copiar el link. Usá el modo manual.');
    });
};

(window as any).exportarPorCurso = async () => {
    // Asegurar que la lista de preinscripciones esté cargada para armar el selector.
    if (!preinscripciones.length) {
        try { await fetchPreinscripciones(); } catch (e) { /* se maneja abajo */ }
    }
    const cursosDisponibles = [...new Set(preinscripciones.map(p => p.curso_nombre))]
        .sort((a, b) => a.localeCompare(b, 'es'));

    if (!cursosDisponibles.length) {
        showModal('Exportar por Curso', '<p>No hay preinscripciones registradas todavía.</p>', [
            { text: 'Cerrar', class: 'button-secondary', action: hideModal },
        ]);
        return;
    }

    const escOpt = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const opciones = cursosDisponibles.map(c => {
        const total = preinscripciones.filter(p => p.curso_nombre === c).length;
        return `<option value="${escOpt(c)}">${escOpt(c)} (${total} preinscripto${total === 1 ? '' : 's'})</option>`;
    }).join('');

    showModal('Exportar por Curso', `
        <p>Elegí el curso cuya lista de preinscripciones querés descargar en Excel:</p>
        <select id="export-curso-select" style="width:100%; padding:8px 12px; border-radius:6px; border:1px solid var(--border-color);">
            ${opciones}
        </select>
    `, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        {
            text: 'Exportar Excel',
            class: 'button-primary',
            action: async () => {
                const select = document.getElementById('export-curso-select') as HTMLSelectElement | null;
                const curso = select ? select.value : '';
                if (!curso) return;
                try {
                    const res = await fetch(`api/preinscripciones/export?curso=${encodeURIComponent(curso)}`);
                    if (!res.ok) {
                        const err = await res.json();
                        alert(err.error || 'Error al exportar.');
                        return;
                    }
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `preinscripciones-${curso.replace(/[^a-z0-9]/gi, '-')}.xlsx`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    hideModal();
                } catch (e) {
                    alert('Error de conexión al exportar.');
                }
            },
        },
    ]);
};

(window as any).deletePreinscripcion = async (id: number) => {
    if (!confirm('¿Eliminar esta preinscripción?')) return;
    const res = await fetch('api/preinscripciones', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_preinscripcion: id })
    });
    if (res.ok) await renderPreinscripcionesView();
    else { const r = await res.json(); alert(r.error || 'Error al eliminar'); }
};

// ======================================================
// ALUMNOS (Students)
// ======================================================
async function fetchStudents() {
    try {
        const response = await fetch('api/alumnos');
        if (!response.ok) throw new Error(`Error del servidor: ${response.status}`);
        students = await response.json();
    } catch (error) {
        console.error('Error al cargar alumnos:', error);
        students = [];
        throw error;
    }
}

async function renderStudentsView() {
    appContent.innerHTML = '<p>Cargando alumnos...</p>';
    try { await fetchStudents(); } catch (error) {
        appContent.innerHTML = `
            <div class="content-header"><h2>Alumnos</h2></div>
            <div class="error-message">
                <strong><i class="bi bi-exclamation-triangle-fill"></i> Error al Cargar Alumnos</strong><br>
                No se pudo obtener la lista. Verifique que XAMPP (Apache, MySQL) esté activo.
                <details style="margin-top:5px;"><summary>Detalles</summary>
                <p style="font-size:.9em">${error instanceof Error ? error.message : String(error)}</p></details>
            </div>`;
        return;
    }
    appContent.innerHTML = '';
    const header = document.createElement('div');
    header.className = 'content-header';
    header.innerHTML = `<h2>Alumnos</h2>`;
    
    const actionsGroup = document.createElement('div');
    actionsGroup.className = 'header-actions-group';
    
    // Import Excel Button (Hidden Input + Button)
    const importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.id = 'excel-import-input';
    importInput.accept = '.xlsx, .xls, .csv';
    importInput.style.display = 'none';
    importInput.onchange = (e) => (window as any).handleImportExcel(e);
    
    const importGroup = document.createElement('div');
    importGroup.style.display = 'flex';
    importGroup.style.alignItems = 'center';
    importGroup.style.gap = '8px';
    importGroup.style.background = '#F5F0E1';
    importGroup.style.padding = '4px 10px';
    importGroup.style.borderRadius = '3rem';
    importGroup.style.border = '1px solid rgba(42, 48, 36, 0.1)';

    const courseSelectLabel = document.createElement('span');
    courseSelectLabel.innerText = 'Inscribir en:';
    courseSelectLabel.style.fontSize = '0.75rem';
    courseSelectLabel.style.fontWeight = '600';
    courseSelectLabel.style.color = '#6B6659';
    courseSelectLabel.style.textTransform = 'uppercase';

    const courseSelect = document.createElement('select');
    courseSelect.id = 'import-course-select';
    courseSelect.className = 'form-control';
    courseSelect.style.fontSize = '0.85rem';
    courseSelect.style.padding = '4px 8px';
    courseSelect.style.border = '1px solid rgba(42, 48, 36, 0.14)';
    courseSelect.style.borderRadius = '0.9rem';
    courseSelect.style.background = '#FFFFFF';
    courseSelect.style.color = '#2A3024';
    courseSelect.style.fontFamily = 'Inter, sans-serif';
    courseSelect.style.minWidth = '180px';
    courseSelect.innerHTML = `<option value="">-- No inscribir --</option>` + 
        courses.map(c => `<option value="${c.id_curso}">${c.nombre} (${c.anio || '-'})</option>`).join('');

    const importButton = document.createElement('button');
    importButton.className = 'button button-secondary';
    importButton.style.padding = '8px 15px';
    importButton.innerHTML = '<i class="bi bi-file-earmark-excel"></i> Importar';
    importButton.onclick = () => importInput.click();

    importGroup.appendChild(courseSelectLabel);
    importGroup.appendChild(courseSelect);
    importGroup.appendChild(importButton);
    
    const addButton = document.createElement('button');
    addButton.className = 'button button-primary';
    addButton.innerHTML = '<i class="bi bi-plus-lg"></i> Añadir Alumno';
    addButton.onclick = () => showAddStudentModal();
    
    actionsGroup.appendChild(importInput);
    actionsGroup.appendChild(importGroup);
    actionsGroup.appendChild(addButton);
    header.appendChild(actionsGroup);

    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-input-container';
    searchContainer.innerHTML = `<i class="bi bi-search"></i><input type="search" placeholder="Buscar por nombre, DNI o email..." aria-label="Buscar alumnos" id="student-search-input">`;

    appContent.appendChild(header);
    appContent.appendChild(searchContainer);

    const tableContainer = document.createElement('div');
    tableContainer.id = 'students-table-container';
    appContent.appendChild(tableContainer);
    renderStudentTable(students);

    const searchInput = document.getElementById('student-search-input') as HTMLInputElement;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const q = (e.target as HTMLInputElement).value.toLowerCase();
            renderStudentTable(students.filter(s =>
                s.nombre.toLowerCase().includes(q) || s.apellido.toLowerCase().includes(q) ||
                s.dni.toLowerCase().includes(q) || s.correo_electronico.toLowerCase().includes(q)
            ));
        });
    }
}

function renderStudentTable(data: Student[]) {
    const container = document.getElementById('students-table-container');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); margin-top:1rem;">No se encontraron alumnos.</p>';
        return;
    }
    container.innerHTML = `
        <table class="data-table">
            <thead><tr><th>Nombre</th><th>Apellido</th><th>DNI / CUIL</th><th>Correo Electrónico</th><th>Teléfono</th><th>Acciones</th></tr></thead>
            <tbody>
                ${data.map(s => `
                    <tr>
                        <td>${s.nombre}</td>
                        <td><strong>${s.apellido}</strong></td>
                        <td>${s.dni}</td>
                        <td>${s.correo_electronico}</td>
                        <td>${s.telefono || '-'}</td>
                        <td class="actions-cell">
                            <a href="#" class="action-link action-link-info" onclick="event.preventDefault(); window.viewStudentProfile(${s.id_alumno})"><i class="bi bi-person-badge"></i> Perfil</a>
                            <a href="#" class="action-link action-link-edit" onclick="event.preventDefault(); window.editStudent(${s.id_alumno})"><i class="bi bi-pencil-square"></i></a>
                            <a href="#" class="action-link action-link-danger" onclick="event.preventDefault(); window.deleteStudent(${s.id_alumno})"><i class="bi bi-trash"></i></a>
                        </td>
                    </tr>`).join('')}
            </tbody>
        </table>`;
}

async function handleSaveStudent(id?: number) {
    const nombre = (document.getElementById('student-nombre') as HTMLInputElement)?.value;
    const apellido = (document.getElementById('student-apellido') as HTMLInputElement)?.value;
    const dni = (document.getElementById('student-dni') as HTMLInputElement)?.value;
    const cuil = (document.getElementById('student-cuil') as HTMLInputElement)?.value;
    const sexo = (document.getElementById('student-sexo') as HTMLSelectElement)?.value;
    const correo_electronico = (document.getElementById('student-email') as HTMLInputElement)?.value;
    const telefono = (document.getElementById('student-telefono') as HTMLInputElement)?.value;
    const domicilio = (document.getElementById('student-domicilio') as HTMLInputElement)?.value;
    const localidad = (document.getElementById('student-localidad') as HTMLInputElement)?.value;
    const fecha_nacimiento = (document.getElementById('student-dob') as HTMLInputElement)?.value;
    const lugar_nacimiento = (document.getElementById('student-lugar') as HTMLInputElement)?.value;
    const nacionalidad = (document.getElementById('student-nacionalidad') as HTMLInputElement)?.value;
    const nivel_estudios = (document.getElementById('student-estudios') as HTMLInputElement)?.value;

    if (!nombre || !apellido || !dni || !correo_electronico) {
        alert('Nombre, Apellido, DNI y Correo Electrónico son obligatorios.');
        return;
    }
    const body: any = { 
        nombre, apellido, dni, cuil: cuil || null, sexo: sexo || null,
        correo_electronico, telefono: telefono || null, domicilio: domicilio || null,
        localidad: localidad || null, fecha_nacimiento: fecha_nacimiento || null,
        lugar_nacimiento: lugar_nacimiento || null, nacionalidad: nacionalidad || null,
        nivel_estudios: nivel_estudios || null
    };
    if (id) body.id_alumno = id;

    try {
        const res = await fetch('api/alumnos', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || `Error HTTP: ${res.status}`);
        alert(result.message || (id ? 'Alumno actualizado.' : 'Alumno añadido.'));
        hideModal();
        await fetchStudents();
        refreshStudentTableFromSearch();
    } catch (e) {
        alert(`Error: ${e instanceof Error ? e.message : String(e)}`);
    }
}

function refreshStudentTableFromSearch() {
    const searchInput = document.getElementById('student-search-input') as HTMLInputElement | null;
    const q = (searchInput?.value || '').toLowerCase().trim();
    if (!q) {
        renderStudentTable(students);
        return;
    }
    renderStudentTable(students.filter(s =>
        s.nombre.toLowerCase().includes(q) || s.apellido.toLowerCase().includes(q) ||
        s.dni.toLowerCase().includes(q) || s.correo_electronico.toLowerCase().includes(q)
    ));
}

function showAddStudentModal(student?: Student) {
    const isEditing = !!student;
    const formHtml = `
        <form id="stu-form">
            <div class="form-row">
                <div class="form-group"><label for="student-nombre">Nombre(s) *</label><input type="text" id="student-nombre" value="${student?.nombre || ''}" required></div>
                <div class="form-group"><label for="student-apellido">Apellido(s) *</label><input type="text" id="student-apellido" value="${student?.apellido || ''}" required></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="student-dni">DNI *</label><input type="text" id="student-dni" value="${student?.dni || ''}" required></div>
                <div class="form-group"><label for="student-cuil">CUIL</label><input type="text" id="student-cuil" value="${student?.cuil || ''}"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="student-email">Correo Electrónico *</label><input type="email" id="student-email" value="${student?.correo_electronico || ''}" required></div>
                <div class="form-group"><label for="student-telefono">Teléfono Celular</label><input type="tel" id="student-telefono" value="${student?.telefono || ''}"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="student-sexo">Sexo</label>
                    <select id="student-sexo">
                        <option value="">Seleccionar...</option>
                        <option value="M" ${student?.sexo === 'M' ? 'selected' : ''}>Masculino</option>
                        <option value="F" ${student?.sexo === 'F' ? 'selected' : ''}>Femenino</option>
                        <option value="O" ${student?.sexo === 'O' ? 'selected' : ''}>Otro</option>
                    </select>
                </div>
                <div class="form-group"><label for="student-dob">Fecha de Nacimiento</label><input type="date" id="student-dob" value="${student?.fecha_nacimiento || ''}"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="student-domicilio">Domicilio</label><input type="text" id="student-domicilio" value="${student?.domicilio || ''}"></div>
                <div class="form-group"><label for="student-localidad">Localidad</label><input type="text" id="student-localidad" value="${student?.localidad || ''}"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="student-lugar">Lugar de Nac.</label><input type="text" id="student-lugar" value="${student?.lugar_nacimiento || ''}"></div>
                <div class="form-group"><label for="student-nacionalidad">Nacionalidad</label><input type="text" id="student-nacionalidad" value="${student?.nacionalidad || ''}"></div>
            </div>
            <div class="form-group"><label for="student-estudios">Nivel de Estudios</label><input type="text" id="student-estudios" value="${student?.nivel_estudios || ''}"></div>
        </form>`;
    showModal(isEditing ? 'Editar Alumno' : 'Añadir Nuevo Alumno', formHtml, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: isEditing ? 'Actualizar' : 'Guardar', class: 'button-primary', action: () => handleSaveStudent(student?.id_alumno) },
    ]);
}

// ======================================================
// PROFESORES (Teachers)
// ======================================================
async function fetchTeachers() {
    const res = await fetch('api/profesores');
    if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
    teachers = await res.json();
}

async function renderTeachersView() {
    appContent.innerHTML = '<p>Cargando profesores...</p>';
    try { await fetchTeachers(); } catch (error) {
        appContent.innerHTML = `
            <div class="content-header"><h2>Profesores</h2></div>
            <div class="error-message">
                <strong><i class="bi bi-exclamation-triangle-fill"></i> Error al Cargar Profesores</strong><br>
                Verifique que XAMPP esté activo.
            </div>`;
        return;
    }
    appContent.innerHTML = '';
    const header = document.createElement('div');
    header.className = 'content-header';
    header.innerHTML = `<h2>Profesores</h2>`;
    const addButton = document.createElement('button');
    addButton.className = 'button button-primary';
    addButton.innerHTML = '<i class="bi bi-plus-lg"></i> Añadir Profesor';
    addButton.onclick = () => showAddTeacherModal();
    header.appendChild(addButton);

    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-input-container';
    searchContainer.innerHTML = `<i class="bi bi-search"></i><input type="search" placeholder="Buscar por nombre o especialidad..." id="teacher-search-input">`;

    appContent.appendChild(header);
    appContent.appendChild(searchContainer);

    const tableContainer = document.createElement('div');
    tableContainer.id = 'teachers-table-container';
    appContent.appendChild(tableContainer);
    renderTeacherTable(teachers);

    const searchInput = document.getElementById('teacher-search-input') as HTMLInputElement;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const q = (e.target as HTMLInputElement).value.toLowerCase();
            renderTeacherTable(teachers.filter(t =>
                t.nombre.toLowerCase().includes(q) || t.apellido.toLowerCase().includes(q) ||
                (t.especialidad || '').toLowerCase().includes(q)
            ));
        });
    }
}

function renderTeacherTable(data: Teacher[]) {
    const container = document.getElementById('teachers-table-container');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); margin-top:1rem;">No se encontraron profesores.</p>';
        return;
    }
    container.innerHTML = `
        <table class="data-table">
            <thead><tr><th>Apellido</th><th>Nombre</th><th>Especialidad</th><th>Teléfono</th><th>Email</th><th>Acciones</th></tr></thead>
            <tbody>
                ${data.map(t => `
                    <tr>
                        <td><strong>${t.apellido}</strong></td>
                        <td>${t.nombre}</td>
                        <td>${t.especialidad}</td>
                        <td>${t.telefono || '-'}</td>
                        <td>${t.correo_electronico}</td>
                        <td class="actions-cell">
                            <a href="#" class="action-link action-link-info" onclick="event.preventDefault(); window.viewTeacherProfile(${t.id_profesor})"><i class="bi bi-person-vcard"></i> Perfil</a>
                            <a href="#" class="action-link action-link-edit" onclick="event.preventDefault(); window.editTeacher(${t.id_profesor})"><i class="bi bi-pencil-square"></i></a>
                            <a href="#" class="action-link action-link-danger" onclick="event.preventDefault(); window.deleteTeacher(${t.id_profesor})"><i class="bi bi-trash"></i></a>
                        </td>
                    </tr>`).join('')}
            </tbody>
        </table>`;
}

async function handleSaveTeacher(id?: number) {
    const nombre = (document.getElementById('teacher-nombre') as HTMLInputElement)?.value;
    const apellido = (document.getElementById('teacher-apellido') as HTMLInputElement)?.value;
    const especialidad = (document.getElementById('teacher-especialidad') as HTMLInputElement)?.value;
    const correo_electronico = (document.getElementById('teacher-email') as HTMLInputElement)?.value;
    const telefono = (document.getElementById('teacher-telefono') as HTMLInputElement)?.value;

    if (!nombre || !apellido || !correo_electronico) {
        alert('Nombre, Apellido y Correo son obligatorios.');
        return;
    }
    const body: any = { nombre, apellido, especialidad: especialidad || null, correo_electronico, telefono: telefono || null };
    if (id) body.id_profesor = id;

    try {
        const res = await fetch('api/profesores', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || `Error HTTP: ${res.status}`);
        alert(result.message || (id ? 'Profesor actualizado.' : 'Profesor añadido.'));
        hideModal();
        await fetchTeachers();
        refreshTeacherTableFromSearch();
    } catch (e) {
        alert(`Error: ${e instanceof Error ? e.message : String(e)}`);
    }
}

function refreshTeacherTableFromSearch() {
    const searchInput = document.getElementById('teacher-search-input') as HTMLInputElement | null;
    const q = (searchInput?.value || '').toLowerCase().trim();
    if (!q) {
        renderTeacherTable(teachers);
        return;
    }
    renderTeacherTable(teachers.filter(t =>
        t.nombre.toLowerCase().includes(q) || t.apellido.toLowerCase().includes(q) ||
        (t.especialidad || '').toLowerCase().includes(q)
    ));
}

function showAddTeacherModal(teacher?: Teacher) {
    const isEditing = !!teacher;
    const formHtml = `
        <form id="tch-form">
            <div class="form-row">
                <div class="form-group"><label for="teacher-apellido">Apellido *</label><input type="text" id="teacher-apellido" value="${teacher?.apellido || ''}" required></div>
                <div class="form-group"><label for="teacher-nombre">Nombre *</label><input type="text" id="teacher-nombre" value="${teacher?.nombre || ''}" required></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="teacher-especialidad">Especialidad</label><input type="text" id="teacher-especialidad" value="${teacher?.especialidad || ''}"></div>
                <div class="form-group"><label for="teacher-telefono">Teléfono</label><input type="text" id="teacher-telefono" value="${teacher?.telefono || ''}"></div>
            </div>
            <div class="form-group"><label for="teacher-email">Correo Electrónico *</label><input type="email" id="teacher-email" value="${teacher?.correo_electronico || ''}" required></div>
        </form>`;
    showModal(isEditing ? 'Editar Profesor' : 'Añadir Nuevo Profesor', formHtml, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: isEditing ? 'Actualizar' : 'Guardar', class: 'button-primary', action: () => handleSaveTeacher(teacher?.id_profesor) },
    ]);
}

async function viewTeacherProfile(id: number) {
    const teacher = teachers.find(t => t.id_profesor === id);
    if (!teacher) return;

    const modalBody = `
        <div class="profile-container">
            <div class="profile-header">
                <div class="profile-avatar"><i class="bi bi-person-workspace"></i></div>
                <div class="profile-info">
                    <h3>${teacher.apellido}, ${teacher.nombre}</h3>
                    <p class="text-muted">${teacher.especialidad || 'Sin especialidad'}</p>
                </div>
            </div>
            
            <div class="profile-tabs" style="margin-bottom:15px;">
                <button class="profile-tab active" data-tab="info" onclick="window.updateTeacherProfileTab('info', ${id})"><i class="bi bi-info-circle"></i> Info</button>
                <button class="profile-tab" data-tab="courses" onclick="window.updateTeacherProfileTab('courses', ${id})"><i class="bi bi-mortarboard"></i> Cursos Dictados</button>
            </div>
            
            <div id="teacher-profile-tab-content" class="tab-content-container">
                <!-- Content will be injected here -->
            </div>
        </div>
    `;

    showModal('Perfil del Profesor', modalBody, [{ text: 'Cerrar', class: 'button-secondary', action: hideModal }]);

    // Initial tab
    (window as any).updateTeacherProfileTab('info', id);
}

(window as any).updateTeacherProfileTab = (tab: string, id: number) => {
    const teacher = teachers.find(t => t.id_profesor === id);
    if (!teacher) return;

    // UI tab active
    document.querySelectorAll('.profile-tab').forEach(t => {
        if (t.getAttribute('data-tab') === tab) t.classList.add('active');
        else t.classList.remove('active');
    });
    const container = document.getElementById('teacher-profile-tab-content');
    if (!container) return;

    if (tab === 'info') {
        container.innerHTML = `
            <div class="info-grid">
                <div class="info-item"><span class="info-label">Apellido y Nombre</span><span class="info-value">${teacher.apellido}, ${teacher.nombre}</span></div>
                <div class="info-item"><span class="info-label">Especialidad</span><span class="info-value">${teacher.especialidad || '-'}</span></div>
                <div class="info-item"><span class="info-label">Email</span><span class="info-value">${teacher.correo_electronico}</span></div>
                <div class="info-item"><span class="info-label">Teléfono</span><span class="info-value">${teacher.telefono || '-'}</span></div>
            </div>`;
    } else {
        // Courses tab
        container.innerHTML = '<p class="text-muted">Cargando cursos...</p>';
        fetch('api/cursos')
            .then(async (res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((allCourses: Course[]) => {
                const myCourses = allCourses.filter(c => Number(c.id_profesor_asignado) === Number(id));
                if (myCourses.length === 0) {
                    container.innerHTML = '<p class="text-muted">No tiene cursos asignados.</p>';
                    return;
                }
                container.innerHTML = `
                    <table class="data-table small-table">
                        <thead><tr><th>Nro</th><th>Año</th><th>Curso</th></tr></thead>
                        <tbody>
                            ${myCourses.map(c => `<tr><td>${c.nro_curso || '-'}</td><td>${c.anio || '-'}</td><td>${c.nombre}</td></tr>`).join('')}
                        </tbody>
                    </table>`;
            })
            .catch(() => {
                container.innerHTML = '<div class="error-message">No se pudieron cargar los cursos del profesor.</div>';
            });
    }
};

// ======================================================
// CURSOS (Courses)
// ======================================================
async function fetchCourses() {
    const res = await fetch('api/cursos');
    if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
    courses = await res.json();
}

async function renderCoursesView() {
    appContent.innerHTML = '<p>Cargando cursos...</p>';
    try {
        await Promise.all([fetchCourses(), fetchTeachers()]);
    } catch (error) {
        appContent.innerHTML = `
            <div class="content-header"><h2>Cursos</h2></div>
            <div class="error-message">
                <strong><i class="bi bi-exclamation-triangle-fill"></i> Error al Cargar Cursos</strong><br>
                Verifique que XAMPP esté activo.
            </div>`;
        return;
    }
    appContent.innerHTML = '';
    const header = document.createElement('div');
    header.className = 'content-header';
    header.innerHTML = `<h2>Cursos</h2>`;
    const headerActions = document.createElement('div');
    headerActions.className = 'header-actions-group';
    const addButton = document.createElement('button');
    addButton.className = 'button button-primary';
    addButton.innerHTML = '<i class="bi bi-plus-lg"></i> Añadir Curso';
    addButton.onclick = () => showAddCourseModal();
    const exportButton = document.createElement('button');
    exportButton.className = 'button button-secondary';
    exportButton.innerHTML = '<i class="bi bi-file-earmark-excel"></i> Exportar Excel';
    exportButton.onclick = () => showExportCourseModal();
    headerActions.appendChild(addButton);
    headerActions.appendChild(exportButton);
    header.appendChild(headerActions);

    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-input-container';
    searchContainer.innerHTML = `<i class="bi bi-search"></i><input type="search" placeholder="Buscar por nombre o número..." id="course-search-input">`;

    appContent.appendChild(header);
    appContent.appendChild(searchContainer);

    const tableContainer = document.createElement('div');
    tableContainer.id = 'courses-table-container';
    appContent.appendChild(tableContainer);
    renderCourseTable(courses);

    const searchInput = document.getElementById('course-search-input') as HTMLInputElement;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const q = (e.target as HTMLInputElement).value.toLowerCase();
            renderCourseTable(courses.filter(c =>
                c.nombre.toLowerCase().includes(q) || (c.nro_curso || '').toLowerCase().includes(q) ||
                (c.anio || '').toString().includes(q)
            ));
        });
    }
}

function renderCourseTable(data: Course[]) {
    const container = document.getElementById('courses-table-container');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); margin-top:1rem;">No se encontraron cursos.</p>';
        return;
    }
    container.innerHTML = `
        <table class="data-table">
            <thead><tr><th>Nro</th><th>Año</th><th>Nombre</th><th>Profesor</th><th>Aula / Horario</th><th>Cap.</th><th>Plan.</th><th>Acciones</th></tr></thead>
            <tbody>
                ${data.map(c => `
                    <tr>
                        <td><span class="badge badge-secondary">${c.nro_curso || '-'}</span></td>
                        <td>${c.anio || '-'}</td>
                        <td style="font-weight:600">${c.nombre}</td>
                        <td>${c.profesor_nombre ? `${c.profesor_nombre} ${c.profesor_apellido}` : '<span class="text-muted">No asignado</span>'}</td>
                        <td style="font-size:0.85rem">
                            <div><i class="bi bi-geo-alt"></i> ${c.aula || '-'}</div>
                            <div class="text-muted"><i class="bi bi-clock"></i> ${c.dias_horarios || '-'}</div>
                        </td>
                        <td>
                            <span style="${(c.cantidad_alumnos || 0) >= c.capacidad ? 'color:#ef4444; font-weight:600;' : ''}">
                                ${c.cantidad_alumnos || 0}/${c.capacidad}
                            </span>
                        </td>
                        <td>
                            ${c.planificacion_pdf_url 
                                ? `<a href="${c.planificacion_pdf_url}" target="_blank" class="action-link" title="Ver Plan"><i class="bi bi-file-pdf-fill" style="font-size:1.2rem; color:#ef4444"></i></a>` 
                                : '<span class="text-muted">-</span>'}
                        </td>
                        <td>
                            <a href="#" class="action-link action-link-info" onclick="event.preventDefault(); window.viewCourseDetail(${c.id_curso})"><i class="bi bi-info-circle"></i> Info</a>
                            <a href="#" class="action-link action-link-edit" onclick="event.preventDefault(); window.editCourse(${c.id_curso})"><i class="bi bi-pencil-square"></i></a>
                            <a href="#" class="action-link action-link-danger" onclick="event.preventDefault(); window.deleteCourse(${c.id_curso})"><i class="bi bi-trash"></i></a>
                        </td>
                    </tr>`).join('')}
            </tbody>
        </table>`;
}

async function showExportCourseModal() {
    if (courses.length === 0) {
        try { await fetchCourses(); } catch (_) {}
    }
    if (courses.length === 0) {
        alert('No hay cursos registrados para exportar.');
        return;
    }

    const escOpt = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const options = courses.map(c => {
        const label = [c.nro_curso, c.nombre, c.anio ? `(${c.anio})` : ''].filter(Boolean).join(' — ');
        return `<option value="${c.id_curso}">${escOpt(label)}</option>`;
    }).join('');

    showModal('Exportar Curso a Excel', `
        <p>Elegí el curso del que querés descargar los alumnos inscriptos, los datos del curso y la asistencia:</p>
        <select id="course-export-select" style="width:100%; padding:8px 12px; border-radius:6px; border:1px solid var(--border-color);">
            ${options}
        </select>
    `, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        {
            text: 'Descargar Excel',
            class: 'button-primary',
            action: async () => {
                const select = document.getElementById('course-export-select') as HTMLSelectElement | null;
                const courseId = select ? select.value : '';
                if (!courseId) return;
                const course = courses.find(c => String(c.id_curso) === courseId);
                try {
                    const res = await fetch(`api/cursos/export?id_curso=${encodeURIComponent(courseId)}`);
                    if (!res.ok) {
                        const err = await res.json().catch(() => ({ error: 'Error al exportar.' }));
                        alert(err.error || 'Error al exportar.');
                        return;
                    }
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    const safeName = (course?.nombre || String(courseId))
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .replace(/[^a-z0-9]+/gi, '-')
                        .replace(/^-|-$/g, '')
                        .toLowerCase();
                    a.download = `curso-${safeName || courseId}.xlsx`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    hideModal();
                } catch (e) {
                    alert('Error de conexión al exportar.');
                }
            },
        },
    ]);
}

async function handleSaveCourse(id?: number, existingPdfUrl?: string) {
    const nombre = (document.getElementById('course-nombre') as HTMLInputElement)?.value;
    const nro_curso = (document.getElementById('course-nro') as HTMLInputElement)?.value;
    const anio = (document.getElementById('course-anio') as HTMLInputElement)?.value;
    const descripcion = (document.getElementById('course-descripcion') as HTMLTextAreaElement)?.value;
    const id_profesor = (document.getElementById('course-profesor') as HTMLSelectElement)?.value;
    const capacidad = (document.getElementById('course-capacidad') as HTMLInputElement)?.value;
    const aula = (document.getElementById('course-aula') as HTMLInputElement)?.value;
    const horarios = (document.getElementById('course-horarios') as HTMLInputElement)?.value;
    const pdfFile = (document.getElementById('course-pdf') as HTMLInputElement)?.files?.[0];

    if (!nombre) { alert('El nombre es obligatorio.'); return; }

    let planificacion_pdf_url = existingPdfUrl || null;

    if (pdfFile) {
        const formData = new FormData();
        formData.append('file', pdfFile);
        try {
            const upRes = await fetch('api/upload', { method: 'POST', body: formData });
            const upData = await upRes.json();
            if (upRes.ok) planificacion_pdf_url = upData.url;
            else { alert('Error subiendo PDF: ' + upData.error); return; }
        } catch (e) { alert('Error de conexión al subir PDF.'); return; }
    }

    const payload = {
        id_curso: id, nombre, nro_curso, anio: parseInt(anio) || null,
        descripcion, id_profesor_asignado: id_profesor ? parseInt(id_profesor) : null,
        capacidad: parseInt(capacidad) || 30, aula,
        dias_horarios: horarios, planificacion_pdf_url
    };

    try {
        const res = await fetch('api/cursos', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (res.ok) {
            hideModal();
            fetchCourses().then(() => renderCoursesView());
        } else alert(result.error);
    } catch (e) { alert('Error de conexión.'); }
}

async function viewCourseDetail(id: number) {
    const course = courses.find(c => c.id_curso === id);
    if (!course) return;

    const modalBody = `
        <div class="profile-container">
            <div class="profile-header">
                <div class="profile-avatar"><i class="bi bi-book"></i></div>
                <div class="profile-main-info">
                    <h2>${course.nombre}</h2>
                    <p class="text-muted">${course.nro_curso ? 'Nro: '+course.nro_curso : ''} ${course.anio ? '| Año: '+course.anio : ''}</p>
                </div>
            </div>
            
            <div class="profile-tabs" style="margin-bottom:15px;">
                <button class="profile-tab active" data-tab="info" onclick="window.updateCourseDetailTab('info', ${id})"><i class="bi bi-info-circle"></i> Información</button>
                <button class="profile-tab" data-tab="students" onclick="window.updateCourseDetailTab('students', ${id})"><i class="bi bi-people"></i> Alumnos</button>
                <button class="profile-tab" data-tab="attendance" onclick="window.updateCourseDetailTab('attendance', ${id})"><i class="bi bi-calendar-check"></i> Asistencia</button>
            </div>
            
            <div id="course-detail-tab-content" class="tab-content-container">
                <!-- Content injected here -->
            </div>
        </div>
    `;

    showModal('Detalle del Curso', modalBody, [{ text: 'Cerrar', class: 'button-secondary', action: hideModal }]);
    (window as any).updateCourseDetailTab('info', id);
}

(window as any).updateCourseDetailTab = async (tab: string, id: number) => {
    const course = courses.find(c => c.id_curso === id);
    if (!course) return;

    // UI tab active
    document.querySelectorAll('.profile-tab').forEach(t => {
        if (t.getAttribute('data-tab') === tab) t.classList.add('active');
        else t.classList.remove('active');
    });
    const container = document.getElementById('course-detail-tab-content');
    if (!container) return;

    if (tab === 'info') {
        container.innerHTML = `
            <div class="info-grid">
                <div class="info-item"><span class="info-label">Profesor</span><span class="info-value">${course.profesor_nombre ? `${course.profesor_nombre} ${course.profesor_apellido}` : 'No asignado'}</span></div>
                <div class="info-item"><span class="info-label">Aula</span><span class="info-value">${course.aula || '-'}</span></div>
                <div class="info-item"><span class="info-label">Horarios</span><span class="info-value">${course.dias_horarios || '-'}</span></div>
                <div class="info-item"><span class="info-label">Capacidad</span><span class="info-value">${course.capacidad} alumnos</span></div>
                <div class="info-item"><span class="info-label">Planificación</span><span class="info-value">
                    ${course.planificacion_pdf_url ? `<a href="${course.planificacion_pdf_url}" target="_blank" class="button button-secondary" style="font-size:0.8rem; padding:4px 8px;"><i class="bi bi-file-pdf"></i> Ver PDF</a>` : 'No disponible'}
                </span></div>
            </div>
            <div style="margin-top:1rem;"><span class="info-label">Descripción</span><p style="font-size:0.9rem; margin-top:5px;">${course.descripcion || 'Sin descripción.'}</p></div>`;
    } else if (tab === 'students') {
        container.innerHTML = '<p class="text-muted">Cargando alumnos...</p>';
        try {
            const res = await fetch(`api/inscripciones?id_curso=${id}`);
            const insc: Inscripcion[] = await res.json();
            if (insc.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay alumnos inscriptos.</p>';
            } else {
                container.innerHTML = `
                    <table class="data-table small-table">
                        <thead><tr><th>Apellido, Nombre</th><th>DNI</th><th>Estado</th></tr></thead>
                        <tbody>
                            ${insc.map(i => `<tr><td>${i.alumno_apellido}, ${i.alumno_nombre}</td><td>${i.alumno_dni}</td><td><span class="badge ${ESTADO_BADGE[i.estado] || 'badge-info'}">${i.estado}</span></td></tr>`).join('')}
                        </tbody>
                    </table>`;
            }
        } catch (e) { container.innerHTML = '<p class="text-danger">Error al cargar alumnos.</p>'; }
    } else if (tab === 'attendance') {
        container.innerHTML = '<p class="text-muted">Cargando historial...</p>';
        try {
            const res = await fetch(`api/asistencias?id_curso=${id}`);
            const history: any[] = await res.json();
            if (history.length === 0) {
                container.innerHTML = '<p class="text-muted">No hay registros de asistencia.</p>';
            } else {
                container.innerHTML = `
                    <table class="data-table small-table">
                        <thead><tr><th>Fecha</th><th>Presentes</th><th>Ausentes</th></tr></thead>
                        <tbody>
                            ${history.map(h => `<tr><td>${new Date(h.fecha + 'T00:00:00Z').toLocaleDateString('es-ES')}</td><td>${h.presentes}</td><td>${h.ausentes}</td></tr>`).join('')}
                        </tbody>
                    </table>`;
            }
        } catch (e) { container.innerHTML = '<p class="text-danger">Error al cargar asistencia.</p>'; }
    }
};

async function showAddCourseModal(course?: Course) {
    if (teachers.length === 0) await fetchTeachers();
    const isEditing = !!course;
    const formHtml = `
        <form id="course-form" onsubmit="event.preventDefault();">
            <div class="form-row">
                <div class="form-group" style="flex: 1;"><label for="course-nro">Nro. de Curso</label><input type="text" id="course-nro" value="${course?.nro_curso || ''}" placeholder="C-101"></div>
                <div class="form-group" style="flex: 1;"><label for="course-anio">Año Lectivo</label><input type="number" id="course-anio" value="${course?.anio || new Date().getFullYear()}"></div>
            </div>
            <div class="form-group"><label for="course-nombre">Nombre del Curso *</label><input type="text" id="course-nombre" value="${course?.nombre || ''}" required></div>
            <div class="form-group"><label for="course-descripcion">Descripción</label><textarea id="course-descripcion" rows="2">${course?.descripcion || ''}</textarea></div>
            <div class="form-row">
                <div class="form-group" style="flex: 2;">
                    <label for="course-profesor">Profesor Asignado</label>
                    <select id="course-profesor">
                        <option value="">Seleccionar profesor...</option>
                        ${teachers.map(t => `<option value="${t.id_profesor}" ${course?.id_profesor_asignado === t.id_profesor ? 'selected' : ''}>${t.nombre} ${t.apellido}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group" style="flex: 1;"><label for="course-capacidad">Capacidad</label><input type="number" id="course-capacidad" value="${course?.capacidad || 30}"></div>
            </div>
            <div class="form-row">
                <div class="form-group" style="flex: 1;"><label for="course-aula">Aula</label><input type="text" id="course-aula" value="${course?.aula || ''}" placeholder="E.g. Aula 1"></div>
                <div class="form-group" style="flex: 2;"><label for="course-horarios">Días y Horarios</label><input type="text" id="course-horarios" value="${course?.dias_horarios || ''}" placeholder="E.g. Lun 14:00"></div>
            </div>
            <div class="form-group">
                <label for="course-pdf">Planificación (PDF)</label>
                <input type="file" id="course-pdf" accept="application/pdf">
                ${course?.planificacion_pdf_url ? `<p class="text-muted" style="font-size:0.8rem; margin-top:5px;"><a href="${course.planificacion_pdf_url}" target="_blank"><i class="bi bi-file-pdf"></i> Ver actual</a></p>` : ''}
            </div>
        </form>`;
    
    showModal(isEditing ? 'Editar Curso' : 'Añadir Curso', formHtml, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: 'Guardar', class: 'button-primary', action: () => handleSaveCourse(course?.id_curso, course?.planificacion_pdf_url) }
    ]);
}

const ESTADOS_INSCRIPCION = ['activa', 'completada', 'cancelada'];

async function fetchInscripciones() {
    const res = await fetch('api/inscripciones');
    if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
    inscripciones = await res.json();
}

async function renderInscripcionesView() {
    appContent.innerHTML = '<p>Cargando inscripciones...</p>';
    try {
        await Promise.all([fetchInscripciones(), fetchStudents(), fetchCourses()]);
    } catch (error) {
        appContent.innerHTML = `<div class="content-header"><h2>Inscripciones</h2></div><div class="error-message"><strong>Error al cargar.</strong></div>`;
        return;
    }
    appContent.innerHTML = '';
    const header = document.createElement('div');
    header.className = 'content-header';
    header.innerHTML = `<h2>Inscripciones</h2>`;
    const addBtn = document.createElement('button');
    addBtn.className = 'button button-primary';
    addBtn.innerHTML = '<i class="bi bi-plus-lg"></i> Nueva Inscripción';
    addBtn.onclick = () => showAddInscripcionModal();
    header.appendChild(addBtn);
    appContent.appendChild(header);

    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-input-container';
    searchContainer.innerHTML = `<i class="bi bi-search"></i><input type="search" placeholder="Buscar por alumno o curso..." id="insc-search-input">`;
    appContent.appendChild(searchContainer);

    const tableContainer = document.createElement('div');
    tableContainer.id = 'inscripciones-table-container';
    appContent.appendChild(tableContainer);
    renderInscripcionTable(inscripciones);

    const searchInput = document.getElementById('insc-search-input') as HTMLInputElement;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const q = (e.target as HTMLInputElement).value.toLowerCase();
            renderInscripcionTable(inscripciones.filter(i =>
                i.alumno_nombre.toLowerCase().includes(q) || i.alumno_apellido.toLowerCase().includes(q) ||
                i.curso_nombre.toLowerCase().includes(q) || i.alumno_dni.includes(q)
            ));
        });
    }
}

const ESTADO_BADGE: Record<string, string> = {
    activa: 'badge-success',
    completada: 'badge-info',
    cancelada: 'badge-danger',
    pagado: 'badge-success',
    pendiente: 'badge-warning',
    vencido: 'badge-danger',
    efectivo: 'badge-info',
    transferencia: 'badge-info',
    tarjeta: 'badge-info',
    otro: 'badge-info',
};

function formatDateSafely(dateStr: string | null | undefined): string {
    if (!dateStr) return '-';
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return '-';
        return date.toLocaleDateString('es-ES');
    } catch (_) {
        return '-';
    }
}

function renderInscripcionTable(data: Inscripcion[]) {
    const container = document.getElementById('inscripciones-table-container');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); margin-top:1rem;">No se encontraron inscripciones.</p>';
        return;
    }
    container.innerHTML = `
        <table class="data-table">
            <thead><tr><th>Alumno</th><th>DNI</th><th>Curso</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
                ${data.map(i => `
                    <tr>
                        <td>${i.alumno_nombre} ${i.alumno_apellido}</td>
                        <td>${i.alumno_dni}</td>
                        <td>${i.curso_nombre}</td>
                        <td>${formatDateSafely(i.fecha_inscripcion)}</td>
                        <td><span class="badge ${ESTADO_BADGE[i.estado] || 'badge-info'}">${i.estado}</span></td>
                        <td>
                            <a href="#" class="action-link" onclick="event.preventDefault(); window.editInscripcion(${i.id_inscripcion})">Editar</a>
                            <a href="#" class="action-link action-link-danger" onclick="event.preventDefault(); window.deleteInscripcion(${i.id_inscripcion})">Eliminar</a>
                        </td>
                    </tr>`).join('')}
            </tbody>
        </table>`;
}

async function showAddInscripcionModal(inscripcion?: Inscripcion) {
    if (students.length === 0) { try { await fetchStudents(); } catch (_) {} }
    if (courses.length === 0) { try { await fetchCourses(); } catch (_) {} }
    const isEditing = !!inscripcion;
    const studentOptions = students.map(s => `<option value="${s.id_alumno}" ${inscripcion?.id_alumno === s.id_alumno ? 'selected' : ''}>${s.nombre} ${s.apellido} (${s.dni})</option>`).join('');
    const courseOptions = courses.map(c => `<option value="${c.id_curso}" ${inscripcion?.id_curso === c.id_curso ? 'selected' : ''}>${c.nombre}</option>`).join('');
    const estadoOptions = ESTADOS_INSCRIPCION.map(e => `<option value="${e}" ${(inscripcion?.estado || 'activa') === e ? 'selected' : ''}>${e}</option>`).join('');
    const formHtml = `
        <form id="insc-form">
            <div class="form-group"><label for="insc-alumno">Alumno *</label>
                <select id="insc-alumno" ${isEditing ? 'disabled' : ''}><option value="">-- Seleccionar --</option>${studentOptions}</select>
            </div>
            <div class="form-group"><label for="insc-curso">Curso *</label>
                <select id="insc-curso" ${isEditing ? 'disabled' : ''}><option value="">-- Seleccionar --</option>${courseOptions}</select>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="insc-fecha">Fecha de Inscripción</label><input type="date" id="insc-fecha" value="${inscripcion?.fecha_inscripcion || new Date().toISOString().substring(0,10)}"></div>
                <div class="form-group"><label for="insc-estado">Estado</label><select id="insc-estado">${estadoOptions}</select></div>
            </div>
            <div class="form-group"><label for="insc-obs">Observaciones</label><textarea id="insc-obs" rows="2">${inscripcion?.observaciones || ''}</textarea></div>
        </form>`;
    showModal(isEditing ? 'Editar Inscripción' : 'Nueva Inscripción', formHtml, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: isEditing ? 'Actualizar' : 'Inscribir', class: 'button-primary', action: () => handleSaveInscripcion(inscripcion?.id_inscripcion) },
    ]);
}

async function handleSaveInscripcion(id?: number) {
    const id_alumno = (document.getElementById('insc-alumno') as HTMLSelectElement)?.value;
    const id_curso = (document.getElementById('insc-curso') as HTMLSelectElement)?.value;
    const fecha = (document.getElementById('insc-fecha') as HTMLInputElement)?.value;
    const estado = (document.getElementById('insc-estado') as HTMLSelectElement)?.value;
    const observaciones = (document.getElementById('insc-obs') as HTMLTextAreaElement)?.value;

    if (!id && (!id_alumno || !id_curso)) { alert('Selecciona un alumno y un curso.'); return; }

    const body: any = { fecha_inscripcion: fecha, estado, observaciones: observaciones || null };
    if (id) { body.id_inscripcion = id; }
    else { body.id_alumno = id_alumno; body.id_curso = id_curso; }

    try {
        const res = await fetch('api/inscripciones', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || `Error HTTP: ${res.status}`);
        alert(result.message || (id ? 'Inscripción actualizada.' : 'Inscripción registrada.'));
        hideModal();
        await fetchInscripciones();
        renderInscripcionTable(inscripciones);
    } catch (e) { alert(`Error: ${e instanceof Error ? e.message : String(e)}`); }
}

// ======================================================
// PAGOS
// ======================================================
async function fetchPagos() {
    const res = await fetch('api/pagos');
    if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
    pagos = await res.json();
}

async function renderPagosView() {
    appContent.innerHTML = '<p>Cargando pagos...</p>';
    try {
        await Promise.all([fetchPagos(), fetchStudents(), fetchCourses()]);
    } catch (error) {
        appContent.innerHTML = `<div class="content-header"><h2>Pagos</h2></div><div class="error-message"><strong>Error al cargar.</strong></div>`;
        return;
    }
    appContent.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'content-header';
    header.innerHTML = `
        <h2>Pagos</h2>
        <div class="view-tabs">
            <button class="tab-btn ${pagosSubView === 'lista' ? 'active' : ''}" onclick="window.setPagosSubView('lista')">Lista de Pagos</button>
            <button class="tab-btn ${pagosSubView === 'estadisticas' ? 'active' : ''}" onclick="window.setPagosSubView('estadisticas')">Estadísticas por Mes</button>
            <button class="tab-btn ${pagosSubView === 'cursos' ? 'active' : ''}" onclick="window.setPagosSubView('cursos')">Reporte por Curso</button>
        </div>
    `;
    const addBtn = document.createElement('button');
    addBtn.className = 'button button-primary';
    addBtn.innerHTML = '<i class="bi bi-plus-lg"></i> Registrar Pago';
    addBtn.onclick = () => showAddPagoModal();
    header.appendChild(addBtn);
    appContent.appendChild(header);

    const container = document.createElement('div');
    container.id = 'pagos-container';
    appContent.appendChild(container);

    if (pagosSubView === 'lista') {
        renderPagosListView();
    } else if (pagosSubView === 'estadisticas') {
        renderPagosStatsView();
    } else if (pagosSubView === 'cursos') {
        renderPagosCourseView();
    }
}

function renderPagosListView() {
    const container = document.getElementById('pagos-container');
    if (!container) return;

    // Summary cards
    const totalCobrado = pagos.filter(p => p.estado === 'pagado').reduce((s, p) => s + Number(p.monto), 0);
    const totalPendiente = pagos.filter(p => p.estado === 'pendiente').reduce((s, p) => s + Number(p.monto), 0);
    const totalVencido = pagos.filter(p => p.estado === 'vencido').reduce((s, p) => s + Number(p.monto), 0);

    const summaryHtml = document.createElement('div');
    summaryHtml.className = 'stats-grid';
    summaryHtml.style.marginBottom = '20px';
    summaryHtml.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#A5C914,#6B7363);"><i class="bi bi-check-circle-fill"></i></div>
            <div class="stat-info"><span class="stat-value">$${totalCobrado.toLocaleString('es-AR')}</span><span class="stat-label">Cobrado</span></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#FFE55E,#A5C914); color:#2A3024;"><i class="bi bi-clock-fill"></i></div>
            <div class="stat-info"><span class="stat-value">$${totalPendiente.toLocaleString('es-AR')}</span><span class="stat-label">Pendiente</span></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#E57373,#7A1F1F);"><i class="bi bi-exclamation-circle-fill"></i></div>
            <div class="stat-info"><span class="stat-value">$${totalVencido.toLocaleString('es-AR')}</span><span class="stat-label">Vencido</span></div>
        </div>
        <div class="stat-card">
            <div class="stat-icon" style="background:linear-gradient(135deg,#555D4E,#6B7363);"><i class="bi bi-receipt"></i></div>
            <div class="stat-info"><span class="stat-value">${pagos.length}</span><span class="stat-label">Total Registros</span></div>
        </div>`;
    container.appendChild(summaryHtml);

    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-input-container';
    searchContainer.innerHTML = `<i class="bi bi-search"></i><input type="search" placeholder="Buscar por alumno, concepto o curso..." id="pagos-search-input">`;
    container.appendChild(searchContainer);

    const tableContainer = document.createElement('div');
    tableContainer.id = 'pagos-table-container';
    container.appendChild(tableContainer);
    renderPagoTable(pagos);

    const searchInput = document.getElementById('pagos-search-input') as HTMLInputElement;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const q = (e.target as HTMLInputElement).value.toLowerCase();
            renderPagoTable(pagos.filter(p =>
                p.alumno_nombre.toLowerCase().includes(q) || p.alumno_apellido.toLowerCase().includes(q) ||
                p.concepto.toLowerCase().includes(q) || p.alumno_dni.includes(q) ||
                (p.curso_nombre && p.curso_nombre.toLowerCase().includes(q))
            ));
        });
    }
}

function renderPagoTable(data: Pago[]) {
    const container = document.getElementById('pagos-table-container');
    if (!container) return;
    if (data.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); margin-top:1rem;">No se encontraron pagos.</p>';
        return;
    }
    container.innerHTML = `
        <table class="data-table">
            <thead><tr><th>Alumno</th><th>Curso</th><th>Concepto</th><th>Monto</th><th>Fecha</th><th>Método</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
                ${data.map(p => `
                    <tr>
                        <td>${p.alumno_nombre} ${p.alumno_apellido}</td>
                        <td>${p.curso_nombre ? p.curso_nombre : '<span class="text-muted">Sin asignar</span>'}</td>
                        <td>${p.concepto}</td>
                        <td><strong>$${Number(p.monto).toLocaleString('es-AR')}</strong></td>
                        <td>${p.fecha_pago ? new Date(`${p.fecha_pago}T00:00:00`).toLocaleDateString('es-AR') : '-'}</td>
                        <td>${p.metodo_pago}</td>
                        <td><span class="badge ${ESTADO_BADGE[p.estado] || 'badge-info'}">${p.estado}</span></td>
                        <td>
                            <a href="#" class="action-link" onclick="event.preventDefault(); window.editPago(${p.id_pago})">Editar</a>
                            <a href="#" class="action-link action-link-danger" onclick="event.preventDefault(); window.deletePago(${p.id_pago})">Eliminar</a>
                        </td>
                    </tr>`).join('')}
            </tbody>
        </table>`;
}

function renderPagosStatsView() {
    const container = document.getElementById('pagos-container');
    if (!container) return;

    // Get last 6 months
    const months: string[] = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        months.push(`${year}-${month}`);
    }

    const monthNames: { [key: string]: string } = {
        '01': 'Enero', '02': 'Febrero', '03': 'Marzo', '04': 'Abril',
        '05': 'Mayo', '06': 'Junio', '07': 'Julio', '08': 'Agosto',
        '09': 'Septiembre', '10': 'Octubre', '11': 'Noviembre', '12': 'Diciembre'
    };

    container.innerHTML = `
        <div class="form-row" style="margin-bottom: 20px;">
            <div class="form-group">
                <label for="stats-month-select">Seleccionar Mes</label>
                <select id="stats-month-select">
                    ${months.map(m => {
                        const [year, month] = m.split('-');
                        return `<option value="${m}">${monthNames[month]} ${year}</option>`;
                    }).join('')}
                </select>
            </div>
        </div>
        <div id="stats-content"></div>
    `;

    const updateStats = () => {
        const selectedMonth = (document.getElementById('stats-month-select') as HTMLSelectElement)?.value;
        if (!selectedMonth) return;

        const monthPagos = pagos.filter(p => p.fecha_pago && p.fecha_pago.startsWith(selectedMonth));
        const totalCobrado = monthPagos.filter(p => p.estado === 'pagado').reduce((s, p) => s + Number(p.monto), 0);
        const totalPagos = monthPagos.length;

        // Payment method breakdown for collected payments only.
        const metodoStats: { [key: string]: { count: number; total: number } } = {};
        monthPagos.filter(p => p.estado === 'pagado').forEach(p => {
            if (!metodoStats[p.metodo_pago]) {
                metodoStats[p.metodo_pago] = { count: 0, total: 0 };
            }
            metodoStats[p.metodo_pago].count++;
            metodoStats[p.metodo_pago].total += Number(p.monto);
        });

        const statsContent = document.getElementById('stats-content');
        if (!statsContent) return;

        statsContent.innerHTML = `
            <div class="stats-grid" style="margin-bottom: 20px;">
                <div class="stat-card">
                    <div class="stat-icon" style="background:linear-gradient(135deg,#A5C914,#6B7363);"><i class="bi bi-cash-coin"></i></div>
                    <div class="stat-info"><span class="stat-value">$${totalCobrado.toLocaleString('es-AR')}</span><span class="stat-label">Total Cobrado</span></div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background:linear-gradient(135deg,#FFE55E,#A5C914); color:#2A3024;"><i class="bi bi-receipt"></i></div>
                    <div class="stat-info"><span class="stat-value">${totalPagos}</span><span class="stat-label">Cantidad de Pagos</span></div>
                </div>
            </div>

            <h3>Formas de Pago (pagados)</h3>
            <table class="data-table" style="margin-bottom: 20px;">
                <thead><tr><th>Método</th><th>Cantidad</th><th>Total</th><th>Porcentaje</th></tr></thead>
                <tbody>
                    ${Object.entries(metodoStats).map(([metodo, stats]) => {
                        const porcentaje = totalCobrado > 0 ? ((stats.total / totalCobrado) * 100).toFixed(1) : '0';
                        return `
                            <tr>
                                <td style="text-transform: capitalize;">${metodo}</td>
                                <td>${stats.count}</td>
                                <td>$${stats.total.toLocaleString('es-AR')}</td>
                                <td>${porcentaje}%</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>

            <h3>Acumulado por Mes (Últimos 6 meses)</h3>
            <table class="data-table">
                <thead><tr><th>Mes</th><th>Total Cobrado</th><th>Cantidad</th></tr></thead>
                <tbody>
                    ${months.map(m => {
                        const [year, month] = m.split('-');
                        const monthData = pagos.filter(p => p.fecha_pago && p.fecha_pago.startsWith(m) && p.estado === 'pagado');
                        const total = monthData.reduce((s, p) => s + Number(p.monto), 0);
                        return `
                            <tr>
                                <td>${monthNames[month]} ${year}</td>
                                <td>$${total.toLocaleString('es-AR')}</td>
                                <td>${monthData.length}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    };

    (document.getElementById('stats-month-select') as HTMLSelectElement)?.addEventListener('change', updateStats);
    updateStats();
}

function renderPagosCourseView() {
    const container = document.getElementById('pagos-container');
    if (!container) return;

    container.innerHTML = `
        <div class="form-row" style="margin-bottom: 20px;">
            <div class="form-group">
                <label for="course-stats-select">Seleccionar Curso</label>
                <select id="course-stats-select">
                    <option value="">-- Todos los Cursos --</option>
                    ${courses.map(c => `<option value="${c.id_curso}">${c.nombre}</option>`).join('')}
                </select>
            </div>
        </div>
        <div id="course-stats-content"></div>
    `;

    const updateCourseStats = () => {
        const selectedCourseId = (document.getElementById('course-stats-select') as HTMLSelectElement)?.value;
        const courseStatsContent = document.getElementById('course-stats-content');
        if (!courseStatsContent) return;

        // Get payments for selected course or all courses
        let coursePagos: Pago[];
        if (selectedCourseId) {
            coursePagos = pagos.filter(p => p.id_curso === parseInt(selectedCourseId) && p.estado === 'pagado');
        } else {
            // Show summary for all courses
            const courseSummary = courses.map(c => {
                const coursePagos = pagos.filter(p => p.id_curso === c.id_curso && p.estado === 'pagado');
                const total = coursePagos.reduce((s, p) => s + Number(p.monto), 0);
                return {
                    course: c,
                    total,
                    count: coursePagos.length
                };
            }).filter(cs => cs.count > 0);

            courseStatsContent.innerHTML = `
                <h3>Resumen por Curso</h3>
                <table class="data-table">
                    <thead><tr><th>Curso</th><th>Cantidad de Pagos</th><th>Total Recaudado</th><th>Acciones</th></tr></thead>
                    <tbody>
                        ${courseSummary.map(cs => `
                            <tr>
                                <td>${cs.course.nombre}</td>
                                <td>${cs.count}</td>
                                <td>$${cs.total.toLocaleString('es-AR')}</td>
                                <td>
                                    <a href="#" class="action-link" onclick="event.preventDefault(); window.viewCoursePayments(${cs.course.id_curso})">Ver Detalle</a>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            return;
        }

        // Show detail for selected course
        const selectedCourse = courses.find(c => c.id_curso === parseInt(selectedCourseId));
        if (!selectedCourse) return;

        const totalCobrado = coursePagos.filter(p => p.estado === 'pagado').reduce((s, p) => s + Number(p.monto), 0);
        const totalPagos = coursePagos.length;

        courseStatsContent.innerHTML = `
            <div class="stats-grid" style="margin-bottom: 20px;">
                <div class="stat-card">
                    <div class="stat-icon" style="background:linear-gradient(135deg,#A5C914,#6B7363);"><i class="bi bi-book-fill"></i></div>
                    <div class="stat-info"><span class="stat-value">${selectedCourse.nombre}</span><span class="stat-label">Curso</span></div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background:linear-gradient(135deg,#FFE55E,#A5C914); color:#2A3024;"><i class="bi bi-cash-coin"></i></div>
                    <div class="stat-info"><span class="stat-value">$${totalCobrado.toLocaleString('es-AR')}</span><span class="stat-label">Total Recaudado</span></div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background:linear-gradient(135deg,#555D4E,#6B7363);"><i class="bi bi-receipt"></i></div>
                    <div class="stat-info"><span class="stat-value">${totalPagos}</span><span class="stat-label">Cantidad de Pagos</span></div>
                </div>
            </div>

            <h3>Alumnos que Pagaron</h3>
            <table class="data-table">
                <thead><tr><th>Alumno</th><th>DNI</th><th>Concepto</th><th>Monto</th><th>Fecha</th><th>Método</th></tr></thead>
                <tbody>
                    ${coursePagos.length ? coursePagos.map(p => `
                        <tr>
                            <td>${p.alumno_nombre} ${p.alumno_apellido}</td>
                            <td>${p.alumno_dni}</td>
                            <td>${p.concepto}</td>
                            <td>$${Number(p.monto).toLocaleString('es-AR')}</td>
                            <td>${p.fecha_pago ? new Date(`${p.fecha_pago}T00:00:00`).toLocaleDateString('es-AR') : '-'}</td>
                            <td>${p.metodo_pago}</td>
                        </tr>
                    `).join('') : '<tr><td colspan="6">Todavía no hay pagos registrados para este curso.</td></tr>'}
                </tbody>
            </table>
        `;
    };

    (document.getElementById('course-stats-select') as HTMLSelectElement)?.addEventListener('change', updateCourseStats);
    updateCourseStats();
}

(window as any).viewCoursePayments = (courseId: number) => {
    (document.getElementById('course-stats-select') as HTMLSelectElement).value = String(courseId);
    const event = new Event('change');
    (document.getElementById('course-stats-select') as HTMLSelectElement).dispatchEvent(event);
};

async function showAddPagoModal(pago?: Pago) {
    if (students.length === 0) { try { await fetchStudents(); } catch (_) {} }
    if (courses.length === 0) { try { await fetchCourses(); } catch (_) {} }
    const isEditing = !!pago;
    const studentOptions = students.map(s => `<option value="${s.id_alumno}" ${pago?.id_alumno === s.id_alumno ? 'selected' : ''}>${s.nombre} ${s.apellido} (${s.dni})</option>`).join('');
    const courseOptions = courses.map(c => `<option value="${c.id_curso}" ${pago?.id_curso === c.id_curso ? 'selected' : ''}>${c.nombre}</option>`).join('');
    const metodoPagoOptions = ['efectivo','transferencia','tarjeta','otro'].map(m => `<option value="${m}" ${(pago?.metodo_pago||'efectivo')===m?'selected':''}>${m}</option>`).join('');
    const estadoPagoOptions = ['pagado','pendiente','vencido'].map(e => `<option value="${e}" ${(pago?.estado||'pagado')===e?'selected':''}>${e}</option>`).join('');
    const formHtml = `
        <form id="pago-form">
            <div class="form-group"><label for="pago-alumno">Alumno *</label>
                <select id="pago-alumno"><option value="">-- Seleccionar --</option>${studentOptions}</select>
            </div>
            <div class="form-group"><label for="pago-curso">Curso (opcional)</label>
                <select id="pago-curso"><option value="">-- Sin asignar --</option>${courseOptions}</select>
            </div>
            <div class="form-row">
                <div class="form-group"><label for="pago-monto">Monto *</label><input type="number" id="pago-monto" value="${pago?.monto || ''}" min="0" step="0.01" placeholder="0.00"></div>
                <div class="form-group"><label for="pago-fecha">Fecha de Pago</label><input type="date" id="pago-fecha" value="${pago?.fecha_pago || new Date().toISOString().substring(0,10)}"></div>
            </div>
            <div class="form-group"><label for="pago-concepto">Concepto *</label><input type="text" id="pago-concepto" value="${pago?.concepto || ''}" placeholder="Ej: Cuota Marzo 2026"></div>
            <div class="form-row">
                <div class="form-group"><label for="pago-metodo">Método de Pago</label><select id="pago-metodo">${metodoPagoOptions}</select></div>
                <div class="form-group"><label for="pago-estado">Estado</label><select id="pago-estado">${estadoPagoOptions}</select></div>
            </div>
            <div class="form-group"><label for="pago-obs">Observaciones</label><textarea id="pago-obs" rows="2">${pago?.observaciones || ''}</textarea></div>
        </form>`;
    showModal(isEditing ? 'Editar Pago' : 'Registrar Pago', formHtml, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: isEditing ? 'Actualizar' : 'Guardar', class: 'button-primary', action: () => handleSavePago(pago?.id_pago) },
    ]);
}

async function handleSavePago(id?: number) {
    const id_alumno = (document.getElementById('pago-alumno') as HTMLSelectElement)?.value;
    const id_curso = (document.getElementById('pago-curso') as HTMLSelectElement)?.value;
    const monto = (document.getElementById('pago-monto') as HTMLInputElement)?.value;
    const concepto = (document.getElementById('pago-concepto') as HTMLInputElement)?.value;
    const fecha_pago = (document.getElementById('pago-fecha') as HTMLInputElement)?.value;
    const metodo_pago = (document.getElementById('pago-metodo') as HTMLSelectElement)?.value;
    const estado = (document.getElementById('pago-estado') as HTMLSelectElement)?.value;
    const observaciones = (document.getElementById('pago-obs') as HTMLTextAreaElement)?.value;

    if (!id_alumno || !monto || !concepto) { alert('Alumno, monto y concepto son obligatorios.'); return; }

    const body: any = { id_alumno, id_curso: id_curso || null, monto: parseFloat(monto), concepto, fecha_pago, metodo_pago, estado, observaciones: observaciones || null };
    if (id) body.id_pago = id;

    try {
        const res = await fetch('api/pagos', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || `Error HTTP: ${res.status}`);
        alert(result.message || (id ? 'Pago actualizado.' : 'Pago registrado.'));
        hideModal();
        await renderPagosView();
    } catch (e) { alert(`Error: ${e instanceof Error ? e.message : String(e)}`); }
}

// ======================================================
// ASISTENCIA (Attendance)
// ======================================================
async function renderAsistenciaView() {
    appContent.innerHTML = '<p>Cargando módulos de asistencia...</p>';
    try {
        if (courses.length === 0) await fetchCourses();
    } catch (e) {
        appContent.innerHTML = '<div class="error-message">Error al cargar cursos para asistencia.</div>';
        return;
    }

    appContent.innerHTML = `
        <div class="content-header">
            <h2>Asistencia</h2>
            <div class="view-tabs">
                <button class="tab-btn ${attendanceSubView === 'tomar' ? 'active' : ''}" onclick="window.setAttendanceSubView('tomar')">Tomar Lista</button>
                <button class="tab-btn ${attendanceSubView === 'historial' ? 'active' : ''}" onclick="window.setAttendanceSubView('historial')">Historial</button>
            </div>
        </div>
        <div id="attendance-container"></div>
    `;

    if (attendanceSubView === 'tomar') {
        renderTomarAsistencia();
    } else {
        renderHistorialAsistencia();
    }
}

async function renderTomarAsistencia() {
    const container = document.getElementById('attendance-container');
    if (!container) return;

    const today = new Date().toISOString().split('T')[0];
    
    container.innerHTML = `
        <div class="attendance-controls card">
            <div class="form-row">
                <div class="form-group">
                    <label>Seleccionar Curso</label>
                    <select id="att-curso-select">
                        <option value="">-- Seleccionar Curso --</option>
                        ${courses.map(c => `<option value="${c.id_curso}">${c.nombre}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Fecha</label>
                    <input type="date" id="att-fecha-input" value="${today}">
                </div>
                <div class="form-group" style="align-self: flex-end;">
                    <button class="button button-primary" onclick="window.loadAttendanceList()"><i class="bi bi-search"></i> Cargar Lista</button>
                </div>
            </div>
        </div>
        <div id="attendance-list-container"></div>
    `;
}

let attendanceList: AsistenciaAlumno[] = [];

(window as any).loadAttendanceList = async () => {
    const cursoId = (document.getElementById('att-curso-select') as HTMLSelectElement).value;
    const fecha = (document.getElementById('att-fecha-input') as HTMLInputElement).value;

    if (!cursoId || !fecha) {
        alert('Seleccione un curso y una fecha.');
        return;
    }

    const listContainer = document.getElementById('attendance-list-container');
    if (listContainer) listContainer.innerHTML = '<p>Cargando alumnos...</p>';

    try {
        const res = await fetch(`api/asistencias?id_curso=${cursoId}&fecha=${fecha}`);
        attendanceList = await res.json();
        renderAttendanceGrid();
    } catch (e) {
        if (listContainer) listContainer.innerHTML = '<p class="error-message">Error al cargar la lista.</p>';
    }
};

function renderAttendanceGrid() {
    const container = document.getElementById('attendance-list-container');
    if (!container) return;

    if (attendanceList.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No hay alumnos inscriptos activos en este curso.</p></div>';
        return;
    }

    container.innerHTML = `
        <div class="attendance-header-actions">
            <span>Total Alumnos: <strong>${attendanceList.length}</strong></span>
            <button class="button button-primary" onclick="window.saveAttendance()"><i class="bi bi-cloud-check-fill"></i> Guardar Asistencia</button>
        </div>
        <div class="attendance-grid">
            ${attendanceList.map((a, index) => `
                <div class="attendance-card">
                    <div class="att-avatar">${a.nombre[0]}${a.apellido[0]}</div>
                    <div class="att-info">
                        <span class="att-name">${a.apellido}, ${a.nombre}</span>
                        <span class="att-dni">DNI: ${a.dni}</span>
                    </div>
                    <div class="att-actions">
                        <div class="att-btn-group">
                            <button class="att-btn att-presente ${a.estado === 'presente' ? 'active' : ''}" onclick="window.updateAttState(${index}, 'presente')">P</button>
                            <button class="att-btn att-ausente ${a.estado === 'ausente' ? 'active' : ''}" onclick="window.updateAttState(${index}, 'ausente')">A</button>
                            <button class="att-btn att-justificado ${a.estado === 'justificado' ? 'active' : ''}" onclick="window.updateAttState(${index}, 'justificado')">J</button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

(window as any).updateAttState = (index: number, state: 'presente' | 'ausente' | 'justificado') => {
    attendanceList[index].estado = state;
    renderAttendanceGrid();
};

(window as any).saveAttendance = async () => {
    const cursoId = (document.getElementById('att-curso-select') as HTMLSelectElement).value;
    const fecha = (document.getElementById('att-fecha-input') as HTMLInputElement).value;

    const payload = {
        id_curso: parseInt(cursoId),
        fecha: fecha,
        registros: attendanceList.map(a => ({
            id_alumno: a.id_alumno,
            estado: a.estado,
            observaciones: a.observaciones || ''
        }))
    };

    try {
        const res = await fetch('api/asistencias', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (res.ok) {
            alert(result.message);
        } else {
            alert('Error: ' + result.error);
        }
    } catch (e) {
        alert('Error de conexión al guardar.');
    }
};

async function renderHistorialAsistencia() {
    const container = document.getElementById('attendance-container');
    if (!container) return;

    container.innerHTML = `
        <div class="attendance-controls card">
            <div class="form-row">
                <div class="form-group">
                    <label>Seleccionar Curso</label>
                    <select id="hist-curso-select" onchange="window.loadAttendanceHistory()">
                        <option value="">-- Seleccionar Curso --</option>
                        ${courses.map(c => `<option value="${c.id_curso}">${c.nombre}</option>`).join('')}
                    </select>
                </div>
            </div>
        </div>
        <div id="attendance-history-container"></div>
    `;
}

(window as any).loadAttendanceHistory = async () => {
    const cursoId = (document.getElementById('hist-curso-select') as HTMLSelectElement).value;
    if (!cursoId) return;

    const container = document.getElementById('attendance-history-container');
    if (container) container.innerHTML = '<p>Cargando historial...</p>';

    try {
        const res = await fetch(`api/asistencias?id_curso=${cursoId}`);
        const history: AsistenciaResumen[] = await res.json();
        
        if (history.length === 0) {
            if (container) container.innerHTML = '<p class="empty-state">No hay registros de asistencia para este curso.</p>';
            return;
        }

        if (container) {
            container.innerHTML = `
                <table class="data-table" style="margin-top: 1rem;">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Total Alumnos</th>
                            <th>Presentes</th>
                            <th>Ausentes</th>
                            <th>Justificados</th>
                            <th>% Asistencia</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${history.map(h => {
                            const percent = Math.round((h.presentes / h.total) * 100);
                            return `
                                <tr>
                                    <td>${new Date(h.fecha + 'T00:00:00Z').toLocaleDateString('es-ES')}</td>
                                    <td>${h.total}</td>
                                    <td style="color: var(--success); font-weight: bold;">${h.presentes}</td>
                                    <td style="color: var(--danger); font-weight: bold;">${h.ausentes}</td>
                                    <td style="color: var(--warning); font-weight: bold;">${h.justificados}</td>
                                    <td>
                                        <div style="display: flex; align-items: center; gap: 8px;">
                                            <div style="flex: 1; height: 8px; background: #F5F0E1; border-radius: 3rem; overflow: hidden;">
                                                <div style="width: ${percent}%; height: 100%; background: ${percent > 70 ? 'var(--success)' : percent > 40 ? 'var(--warning)' : 'var(--danger)'}"></div>
                                            </div>
                                            <span>${percent}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <button class="action-link" onclick="window.viewDayAttendance('${h.fecha}', ${cursoId})">Ver Detalle</button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (e) {
        if (container) container.innerHTML = '<p class="error-message">Error al cargar el historial.</p>';
    }
};

(window as any).viewDayAttendance = (fecha: string, cursoId: number) => {
    attendanceSubView = 'tomar';
    renderAsistenciaView().then(() => {
        (document.getElementById('att-curso-select') as HTMLSelectElement).value = cursoId.toString();
        (document.getElementById('att-fecha-input') as HTMLInputElement).value = fecha;
        (window as any).loadAttendanceList();
    });
};

(window as any).setAttendanceSubView = (subView: 'tomar' | 'historial') => {
    attendanceSubView = subView;
    renderAsistenciaView();
};

(window as any).setPagosSubView = (subView: 'lista' | 'estadisticas' | 'cursos') => {
    pagosSubView = subView;
    renderPagosView();
};

// ======================================================
// GLOBAL WINDOW BINDINGS (for inline onclick)
// ======================================================
(window as any).navigateTo = navigateTo;

(window as any).editStudent = (id: number) => {
    const s = students.find(x => x.id_alumno === id);
    if (s) showAddStudentModal(s);
};
(window as any).deleteStudent = async (id: number) => {
    if (!confirm('¿Eliminar este alumno? Esta acción no se puede deshacer.')) return;
    try {
        const res = await fetch('api/alumnos', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id_alumno: id }) });
        if (res.ok) {
            await fetchStudents();
            refreshStudentTableFromSearch();
        } else {
            const r = await res.json();
            alert(r.error || 'Error al eliminar.');
        }
    } catch (e) { alert('Error de conexión.'); }
};

(window as any).editTeacher = (id: number) => {
    const t = teachers.find(x => x.id_profesor === id);
    if (t) showAddTeacherModal(t);
};
(window as any).deleteTeacher = async (id: number) => {
    if (!confirm('¿Eliminar profesor? Esta acción no se puede deshacer.')) return;
    try {
        const res = await fetch('api/profesores', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_profesor: id }),
        });
        if (res.ok) {
            await fetchTeachers();
            refreshTeacherTableFromSearch();
        } else {
            const r = await res.json();
            alert(r.error || 'Error al eliminar.');
        }
    } catch (e) {
        alert('Error de conexión.');
    }
};

(window as any).editCourse = (id: number) => { const c = courses.find(x => x.id_curso === id); if(c) showAddCourseModal(c); };
(window as any).deleteCourse = (id: number) => { if(confirm('¿Eliminar curso?')) { fetch('api/cursos', { method:'DELETE', body:JSON.stringify({id_curso:id}) }).then(() => { fetchCourses(); renderCoursesView(); }); } };
(window as any).viewCourseDetail = viewCourseDetail;

(window as any).viewTeacherProfile = viewTeacherProfile;

(window as any).viewStudentProfile = async (id: number) => {
    const student = students.find(s => s.id_alumno === id);
    if (!student) return;

    showModal(`Perfil de Alumno: ${student.nombre} ${student.apellido}`, '<p>Cargando historial...</p>', [
        { text: 'Cerrar', class: 'button-secondary', action: hideModal }
    ]);

    try {
        // Ensure data is loaded
        if (inscripciones.length === 0) await fetchInscripciones();
        if (pagos.length === 0) await fetchPagos();
        
        const myInscripciones = inscripciones.filter(i => i.id_alumno === id);
        
        const contentHtml = `
            <div class="profile-container">
                <div class="profile-header">
                    <div class="profile-avatar">${student.nombre[0]}${student.apellido[0]}</div>
                    <div class="profile-info">
                        <h3>${student.nombre} ${student.apellido}</h3>
                        <p>DNI: ${student.dni} | CUIL: ${student.cuil || '-'}</p>
                    </div>
                </div>
                
                <div class="profile-tabs" style="margin-bottom:15px;">
                    <button class="profile-tab active" data-tab="info" onclick="window.updateProfileTab('info', ${id})"><i class="bi bi-info-circle"></i> Info</button>
                    <button class="profile-tab" data-tab="inscripciones" onclick="window.updateProfileTab('inscripciones', ${id})"><i class="bi bi-card-checklist"></i> Inscripciones (${myInscripciones.length})</button>
                    <button class="profile-tab" data-tab="pagos" onclick="window.updateProfileTab('pagos', ${id})"><i class="bi bi-currency-dollar"></i> Pagos</button>
                </div>
                
                <div id="profile-tab-content" class="profile-content">
                    <!-- Dynamic content here -->
                </div>
            </div>
        `;
        
        modalBodyEl.innerHTML = contentHtml;
        (window as any).updateProfileTab('info', id);

    } catch (err) {
        modalBodyEl.innerHTML = `<div class="error-message">Error al cargar el perfil: ${err}</div>`;
    }
};

(window as any).updateProfileTab = (tab: string, studentId: number) => {
    const student = students.find(s => s.id_alumno === studentId);
    if (!student) return;

    // Update active tab UI
    document.querySelectorAll('.profile-tab').forEach(t => {
        if (t.getAttribute('data-tab') === tab) t.classList.add('active');
        else t.classList.remove('active');
    });

    const contentEl = document.getElementById('profile-tab-content');
    if (!contentEl) return;

    if (tab === 'info') {
        contentEl.innerHTML = `
            <div class="info-grid">
                <div class="info-item"><span class="info-label">Email</span><span class="info-value">${student.correo_electronico}</span></div>
                <div class="info-item"><span class="info-label">Teléfono</span><span class="info-value">${student.telefono || '-'}</span></div>
                <div class="info-item"><span class="info-label">Sexo</span><span class="info-value">${student.sexo || '-'}</span></div>
                <div class="info-item"><span class="info-label">Fec. Nacimiento</span><span class="info-value">${student.fecha_nacimiento || '-'}</span></div>
                <div class="info-item"><span class="info-label">Domicilio</span><span class="info-value">${student.domicilio || '-'}</span></div>
                <div class="info-item"><span class="info-label">Localidad</span><span class="info-value">${student.localidad || '-'}</span></div>
                <div class="info-item"><span class="info-label">Nacionalidad</span><span class="info-value">${student.nacionalidad || '-'}</span></div>
                <div class="info-item"><span class="info-label">Nivel Estudios</span><span class="info-value">${student.nivel_estudios || '-'}</span></div>
            </div>
        `;
    } else if (tab === 'inscripciones') {
        const myInscripciones = inscripciones.filter(i => i.id_alumno === studentId);
        if (myInscripciones.length === 0) {
            contentEl.innerHTML = '<p class="text-muted">No hay inscripciones registradas.</p>';
        } else {
            contentEl.innerHTML = `
                <table class="data-table small-table">
                    <thead><tr><th>Curso</th><th>Fecha</th><th>Estado</th></tr></thead>
                    <tbody>
                        ${myInscripciones.map(i => `
                            <tr>
                                <td>${i.curso_nombre}</td>
                                <td>${formatDateSafely(i.fecha_inscripcion)}</td>
                                <td><span class="badge ${ESTADO_BADGE[i.estado] || 'badge-info'}">${i.estado}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } else if (tab === 'pagos') {
        const myPagos = pagos.filter(p => p.id_alumno === studentId);
        const totalPagado = myPagos.filter(p => p.estado === 'pagado').reduce((sum, p) => sum + Number(p.monto), 0);
        const totalPendiente = myPagos.filter(p => p.estado === 'pendiente').reduce((sum, p) => sum + Number(p.monto), 0);
        
        contentEl.innerHTML = `
            <div class="profile-stats">
                <div class="pstat-card"><span class="pstat-value text-success">$${totalPagado.toLocaleString()}</span><span class="pstat-label">Total Pagado</span></div>
                <div class="pstat-card"><span class="pstat-value text-warning">$${totalPendiente.toLocaleString()}</span><span class="pstat-label">Pendiente</span></div>
                <div class="pstat-card"><span class="pstat-value">${myPagos.length}</span><span class="pstat-label">Transacciones</span></div>
            </div>
            <table class="data-table small-table">
                <thead><tr><th>Concepto</th><th>Monto</th><th>Fecha</th><th>Estado</th></tr></thead>
                <tbody>
                    ${myPagos.map(p => `
                        <tr>
                            <td>${p.concepto}</td>
                            <td>$${Number(p.monto).toLocaleString()}</td>
                            <td>${p.fecha_pago ? new Date(`${p.fecha_pago}T00:00:00`).toLocaleDateString('es-AR') : '-'}</td>
                            <td><span class="badge ${ESTADO_BADGE[p.estado] || 'badge-info'}">${p.estado}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
};

(window as any).editInscripcion = (id: number) => {
    const i = inscripciones.find(x => x.id_inscripcion === id);
    if (i) showAddInscripcionModal(i);
};
(window as any).deleteInscripcion = async (id: number) => {
    if (!confirm('¿Eliminar esta inscripción?')) return;
    try {
        const res = await fetch('api/inscripciones', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id_inscripcion: id }) });
        if (res.ok) { await fetchInscripciones(); renderInscripcionTable(inscripciones); }
        else { const r = await res.json(); alert(r.error || 'Error al eliminar.'); }
    } catch (e) { alert('Error de conexión.'); }
};

(window as any).editPago = async (id: number) => {
    const p = pagos.find(x => x.id_pago === id);
    if (p) await showAddPagoModal(p);
};
(window as any).deletePago = async (id: number) => {
    if (!confirm('¿Eliminar este pago?')) return;
    try {
        const res = await fetch('api/pagos', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id_pago: id }) });
        if (res.ok) { await renderPagosView(); }
        else { const r = await res.json(); alert(r.error || 'Error al eliminar.'); }
    } catch (e) { alert('Error de conexión.'); }
};

// ======================================================
// USUARIOS (Gestión de acceso al panel)
// ======================================================
async function fetchUsers() {
    try {
        const res = await fetch('api/usuarios');
        if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
        users = await res.json();
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
    }
}

async function renderUsersView() {
    appContent.innerHTML = '<p>Cargando usuarios...</p>';
    await fetchUsers();
    appContent.innerHTML = `
        <div class="content-header">
            <h2>Usuarios del Panel</h2>
            <button class="button button-primary" onclick="window.showAddUserModal()"><i class="bi bi-plus-lg"></i> Nuevo Usuario</button>
        </div>
        <table class="data-table">
            <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Fecha Creación</th><th>Acciones</th></tr></thead>
            <tbody>
                ${users.map(u => `
                    <tr>
                        <td><strong>${u.usuario}</strong></td>
                        <td>${u.nombre}</td>
                        <td><span class="badge ${u.rol === 'admin' ? 'badge-success' : 'badge-info'}">${u.rol}</span></td>
                        <td>${new Date(u.fecha_creacion).toLocaleDateString('es-AR')}</td>
                        <td class="actions-cell">
                            <a href="#" class="action-link action-link-edit" onclick="event.preventDefault(); window.editUser(${u.id_usuario})"><i class="bi bi-pencil"></i> Editar</a>
                            <a href="#" class="action-link action-link-danger" onclick="event.preventDefault(); window.deleteUser(${u.id_usuario})"><i class="bi bi-trash"></i></a>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

(window as any).showAddUserModal = () => {
    const body = `
        <div class="form-group">
            <label for="user-usuario">Usuario (login)</label>
            <input type="text" id="user-usuario" required>
        </div>
        <div class="form-group">
            <label for="user-nombre">Nombre completo</label>
            <input type="text" id="user-nombre" required>
        </div>
        <div class="form-group">
            <label for="user-rol">Rol</label>
            <select id="user-rol">
                <option value="profesor">Profesor</option>
                <option value="admin">Admin</option>
            </select>
        </div>
        <div class="form-group">
            <label for="user-password">Contraseña</label>
            <input type="password" id="user-password" required>
        </div>
    `;
    showModal('Nuevo Usuario', body, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: 'Guardar', class: 'button-primary', action: async () => handleSaveUser() }
    ]);
};

(window as any).editUser = (id: number) => {
    const u = users.find(x => x.id_usuario === id);
    if (!u) return;
    const body = `
        <div class="form-group">
            <label for="edit-user-usuario">Usuario (login)</label>
            <input type="text" id="edit-user-usuario" value="${u.usuario}" required>
        </div>
        <div class="form-group">
            <label for="edit-user-nombre">Nombre completo</label>
            <input type="text" id="edit-user-nombre" value="${u.nombre}" required>
        </div>
        <div class="form-group">
            <label for="edit-user-rol">Rol</label>
            <select id="edit-user-rol">
                <option value="profesor" ${u.rol === 'profesor' ? 'selected' : ''}>Profesor</option>
                <option value="admin" ${u.rol === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
        </div>
        <div class="form-group">
            <label for="edit-user-password">Contraseña (dejar vacío para no cambiar)</label>
            <input type="password" id="edit-user-password">
        </div>
    `;
    showModal('Editar Usuario', body, [
        { text: 'Cancelar', class: 'button-secondary', action: hideModal },
        { text: 'Guardar', class: 'button-primary', action: async () => handleSaveUser(id) }
    ]);
};

async function handleSaveUser(id?: number) {
    const prefix = id ? 'edit-user-' : 'user-';
    const usuario = (document.getElementById(`${prefix}usuario`) as HTMLInputElement).value.trim();
    const nombre = (document.getElementById(`${prefix}nombre`) as HTMLInputElement).value.trim();
    const rol = (document.getElementById(`${prefix}rol`) as HTMLSelectElement).value;
    const password = (document.getElementById(`${prefix}password`) as HTMLInputElement).value;

    if (!usuario || !nombre || !rol) {
        alert('Completá usuario, nombre y rol.');
        return;
    }
    if (!id && !password) {
        alert('La contraseña es obligatoria para usuarios nuevos.');
        return;
    }

    const payload: any = { usuario, nombre, rol };
    if (password) payload.password = password;
    if (id) payload.id_usuario = id;

    try {
        const res = await fetch('api/usuarios', {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const r = await res.json();
        if (res.ok) {
            hideModal();
            await renderUsersView();
        } else {
            alert(r.error || 'Error al guardar usuario.');
        }
    } catch (e) {
        alert('Error de conexión.');
    }
}

(window as any).deleteUser = async (id: number) => {
    if (!confirm('¿Eliminar este usuario?')) return;
    try {
        const res = await fetch('api/usuarios', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_usuario: id })
        });
        if (res.ok) await renderUsersView();
        else { const r = await res.json(); alert(r.error || 'Error al eliminar.'); }
    } catch (e) { alert('Error de conexión.'); }
};

// ======================================================
// GLOBAL SEARCH
// ======================================================
async function performGlobalSearch(query: string): Promise<SearchResult[]> {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();

    const results: SearchResult[] = [];

    // Search in students
    if (students.length === 0) {
        try {
            const sRes = await fetch('api/alumnos');
            if (sRes.ok) students = await sRes.json();
        } catch (_) {}
    }
    students.forEach(s => {
        if (s.nombre.toLowerCase().includes(q) || s.apellido.toLowerCase().includes(q) || s.dni.includes(q)) {
            results.push({
                type: 'student',
                id: s.id_alumno,
                label: `${s.nombre} ${s.apellido}`,
                subtitle: `DNI: ${s.dni}`,
                viewId: 'students'
            });
        }
    });

    // Search in teachers
    if (teachers.length === 0) {
        try {
            const tRes = await fetch('api/profesores');
            if (tRes.ok) teachers = await tRes.json();
        } catch (_) {}
    }
    teachers.forEach(t => {
        if (t.nombre.toLowerCase().includes(q) || t.apellido.toLowerCase().includes(q) || (t.especialidad && t.especialidad.toLowerCase().includes(q))) {
            results.push({
                type: 'teacher',
                id: t.id_profesor,
                label: `${t.nombre} ${t.apellido}`,
                subtitle: t.especialidad || 'Profesor',
                viewId: 'teachers'
            });
        }
    });

    // Search in courses
    if (courses.length === 0) {
        try {
            const cRes = await fetch('api/cursos');
            if (cRes.ok) courses = await cRes.json();
        } catch (_) {}
    }
    courses.forEach(c => {
        if (c.nombre.toLowerCase().includes(q) || (c.nro_curso && c.nro_curso.toLowerCase().includes(q))) {
            results.push({
                type: 'course',
                id: c.id_curso,
                label: c.nombre,
                subtitle: c.nro_curso ? `N° ${c.nro_curso}` : 'Curso',
                viewId: 'courses'
            });
        }
    });

    // Search in preinscripciones
    if (preinscripciones.length === 0) {
        try {
            const preRes = await fetch('api/preinscripciones');
            if (preRes.ok) preinscripciones = await preRes.json();
        } catch (_) {}
    }
    preinscripciones.forEach(p => {
        if (p.nombre.toLowerCase().includes(q) || p.apellido.toLowerCase().includes(q) || p.dni.includes(q) || p.curso_nombre.toLowerCase().includes(q)) {
            results.push({
                type: 'preenrollment',
                id: p.id_preinscripcion,
                label: `${p.nombre} ${p.apellido}`,
                subtitle: `Preinscripción: ${p.curso_nombre}`,
                viewId: 'preenrollments'
            });
        }
    });

    // Limit results
    return results.slice(0, 10);
}

function showGlobalSearchDropdown(results: SearchResult[]) {
    const searchContainer = document.querySelector('.search-bar-container') as HTMLElement;
    if (!searchContainer) return;

    // Remove existing dropdown
    const existing = document.getElementById('global-search-dropdown');
    if (existing) existing.remove();

    if (results.length === 0) return;

    const dropdown = document.createElement('div');
    dropdown.id = 'global-search-dropdown';
    dropdown.className = 'global-search-dropdown';

    const typeIcons: { [key: string]: string } = {
        student: 'bi-person-fill',
        teacher: 'bi-person-badge-fill',
        course: 'bi-book-fill',
        enrollment: 'bi-card-checklist',
        preenrollment: 'bi-stars'
    };

    dropdown.innerHTML = results.map(r => `
        <div class="search-result-item" data-type="${r.type}" data-id="${r.id}" data-view="${r.viewId}">
            <i class="bi ${typeIcons[r.type] || 'bi-search'}"></i>
            <div class="search-result-content">
                <div class="search-result-label">${r.label}</div>
                <div class="search-result-subtitle">${r.subtitle}</div>
            </div>
        </div>
    `).join('');

    searchContainer.style.position = 'relative';
    searchContainer.appendChild(dropdown);

    // Add click handlers
    dropdown.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
            const viewId = item.getAttribute('data-view');
            const type = item.getAttribute('data-type');
            const id = parseInt(item.getAttribute('data-id') || '0');

            if (viewId) {
                navigateTo(viewId);
                dropdown.remove();
                const searchInput = searchContainer.querySelector('input') as HTMLInputElement;
                if (searchInput) searchInput.value = '';
            }
        });
    });
}

function hideGlobalSearchDropdown() {
    const existing = document.getElementById('global-search-dropdown');
    if (existing) existing.remove();
}

function setupGlobalSearch() {
    const searchContainer = document.querySelector('.search-bar-container');
    const searchInput = searchContainer?.querySelector('input[type="search"]') as HTMLInputElement;
    if (!searchInput) return;

    let debounceTimer: number;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = (e.target as HTMLInputElement).value.trim();

        if (query.length < 2) {
            hideGlobalSearchDropdown();
            return;
        }

        debounceTimer = window.setTimeout(async () => {
            const results = await performGlobalSearch(query);
            showGlobalSearchDropdown(results);
        }, 300);
    });

    searchInput.addEventListener('blur', () => {
        // Delay hiding to allow click on dropdown items
        setTimeout(hideGlobalSearchDropdown, 200);
    });

    searchInput.addEventListener('focus', () => {
        const query = searchInput.value.trim();
        if (query.length >= 2) {
            performGlobalSearch(query).then(showGlobalSearchDropdown);
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hideGlobalSearchDropdown();
    });
}

// ======================================================
// APP INIT
// ======================================================
document.addEventListener('DOMContentLoaded', async () => {
    if (modalCloseButton) modalCloseButton.onclick = hideModal;
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay && !modalOverlay.classList.contains('hidden')) hideModal();
    });
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) hideModal(); });
    }
    const logoutBtn = document.getElementById('logout-button');
    if (logoutBtn) logoutBtn.onclick = logout;
    if (sidebarToggleButton) sidebarToggleButton.onclick = toggleSidebar;

    try { sidebarHidden = localStorage.getItem('edumanager-sidebar-hidden') === '1'; } catch (_) {}
    applySidebarState();

    setupGlobalSearch();

    const authed = await checkAuth();
    if (authed) {
        enterApp();
    } else {
        renderLoginView();
    }
});

(window as any).handleImportExcel = async (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array', cellDates: true });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const json: any[] = XLSX.utils.sheet_to_json(sheet);

            if (json.length === 0) {
                alert('Archivo vacío.');
                return;
            }

            // User mapping helper
            const getVal = (row: any, keys: string[]) => {
                const k = Object.keys(row).find(rk => keys.some(expected => rk.toLowerCase().includes(expected.toLowerCase())));
                return k ? row[k] : null;
            };

            const mapped = json.map(row => {
                const cuil = getVal(row, ['cuil'])?.toString() || '';
                const dni = getVal(row, ['dni'])?.toString() || cuil.replace(/\D/g, '').slice(-8) || '';
                
                return {
                    nombre: getVal(row, ['nombre']),
                    apellido: getVal(row, ['apellido']),
                    dni: dni,
                    cuil: cuil,
                    sexo: getVal(row, ['sexo']),
                    correo_electronico: getVal(row, ['email', 'correo']) || `${dni}@test.com`, // Fallback if no email
                    telefono: getVal(row, ['teléfono', 'celular']),
                    domicilio: getVal(row, ['domicilio', 'dirección']),
                    localidad: getVal(row, ['localidad']),
                    fecha_nacimiento: getVal(row, ['nacimiento']) instanceof Date 
                        ? (getVal(row, ['nacimiento']) as Date).toISOString().split('T')[0]
                        : getVal(row, ['nacimiento']),
                    lugar_nacimiento: getVal(row, ['lugar de nacimiento']),
                    nacionalidad: getVal(row, ['nacionalidad']),
                    nivel_estudios: getVal(row, ['nivel de estudios'])
                };
            }).filter(s => s.nombre && s.apellido);

            if (!confirm(`Se encontraron ${mapped.length} alumnos. ¿Importar?`)) return;

            const id_curso = (document.getElementById('import-course-select') as HTMLSelectElement)?.value;
            const payload = id_curso ? { id_curso: parseInt(id_curso), students: mapped } : mapped;

            const res = await fetch('api/alumnos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await res.json();
            alert(result.message || result.error);
            await fetchStudents();
            renderStudentsView();
        } catch (err) {
            console.error(err);
            alert('Error al procesar el archivo.');
        }
    };
    reader.readAsArrayBuffer(file);
    event.target.value = '';
};

