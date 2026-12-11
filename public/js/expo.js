(function () {
    const coursesListEl = document.getElementById('courses-list-container');
    const familiaChipsEl = document.getElementById('familia-chips');
    const countLabelEl = document.getElementById('courses-count-label');
    const searchInput = document.getElementById('course-search');
    const turnoBtns = document.querySelectorAll('.turno-tabs .chip-btn');

    const selectCurso = document.getElementById('pre-curso');
    const inputCodigo = document.getElementById('pre-curso-codigo');
    const inputFamilia = document.getElementById('pre-curso-familia');
    const inputTurno = document.getElementById('pre-curso-turno');
    const inputHorarios = document.getElementById('pre-curso-horarios');
    const selectedLabel = document.getElementById('selected-course-label');

    const form = document.getElementById('preinscripcion-form');
    const feedbackEl = document.getElementById('pre-feedback');
    const submitBtn = document.getElementById('btn-submit-pre');

    let allCourses = [];
    let statsMap = {};
    let activeTurno = 'todos';
    let activeFamilia = 'todas';
    let searchQuery = '';

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function normalizeText(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    async function loadData() {
        try {
            const [coursesRes, statsRes] = await Promise.all([
                fetch('data/cursos_2027.json'),
                fetch('api/preinscripciones?stats=1').catch(() => null)
            ]);
            if (coursesRes && coursesRes.ok) {
                const json = await coursesRes.json();
                allCourses = json.cursos || [];
            }
            if (statsRes && statsRes.ok) {
                const stats = await statsRes.json();
                if (Array.isArray(stats)) {
                    stats.forEach(item => {
                        statsMap[item.curso_nombre] = parseInt(item.total, 10) || 0;
                    });
                }
            }
        } catch (err) {
            console.error('Error cargando cursos:', err);
        }
        renderFamiliaChips();
        populateSelectOptions();
        renderCourses();
    }

    function renderFamiliaChips() {
        if (!familiaChipsEl) return;
        const familias = [...new Set(allCourses.map(c => c.familia))];
        const chips = ['todas', ...familias];
        familiaChipsEl.innerHTML = chips.map(fam => {
            const label = fam === 'todas' ? 'Todas las familias' : fam;
            const active = activeFamilia === fam ? 'active' : '';
            return `<button type="button" class="chip-btn ${active}" data-familia="${escapeHtml(fam)}">${escapeHtml(label)}</button>`;
        }).join('');

        familiaChipsEl.querySelectorAll('.chip-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                activeFamilia = btn.getAttribute('data-familia') || 'todas';
                renderFamiliaChips();
                renderCourses();
            });
        });
    }

    function populateSelectOptions() {
        if (!selectCurso) return;
        const grouped = {};
        allCourses.forEach(c => {
            if (!grouped[c.familia]) grouped[c.familia] = [];
            grouped[c.familia].push(c);
        });

        let html = '<option value="">-- Seleccioná un curso --</option>';
        Object.keys(grouped).forEach(fam => {
            html += `<optgroup label="${escapeHtml(fam)}">`;
            grouped[fam].forEach(c => {
                const label = `${c.nombre} (${c.dias} · ${c.horario})`;
                html += `<option value="${escapeHtml(c.nombre)}" data-codigo="${escapeHtml(c.codigo)}" data-familia="${escapeHtml(c.familia)}" data-turno="${escapeHtml(c.turno)}" data-horarios="${escapeHtml(c.dias + ' · ' + c.horario)}">${escapeHtml(label)}</option>`;
            });
            html += '</optgroup>';
        });
        selectCurso.innerHTML = html;
    }

    function getFilteredCourses() {
        const q = normalizeText(searchQuery);
        return allCourses.filter(c => {
            if (activeFamilia !== 'todas' && c.familia !== activeFamilia) return false;
            if (activeTurno === 'Mañana' && c.turno !== 'Mañana') return false;
            if (activeTurno === 'Noche' && c.turno !== 'Noche' && c.turno !== 'Tarde-Noche') return false;
            if (!q) return true;
            const haystack = normalizeText([c.nombre, c.familia, c.dias, c.horario, c.instructor, c.codigo, c.requisitos].join(' '));
            return haystack.includes(q);
        });
    }

    function renderCourses() {
        if (!coursesListEl) return;
        const filtered = getFilteredCourses();
        if (countLabelEl) {
            countLabelEl.textContent = `Mostrando ${filtered.length} de ${allCourses.length} trayectos disponibles`;
        }

        if (filtered.length === 0) {
            coursesListEl.innerHTML = `
                <div style="background: var(--surface-sand); border-radius: 1.5rem; padding: 2rem; text-align: center; color: var(--taupe);">
                    No encontramos cursos con ese filtro. Probá borrando el buscador o seleccionando "Todos los turnos".
                </div>`;
            return;
        }

        const groups = {};
        filtered.forEach(c => {
            if (!groups[c.familia]) groups[c.familia] = [];
            groups[c.familia].push(c);
        });

        coursesListEl.innerHTML = Object.keys(groups).map(fam => {
            const rows = groups[fam].map(c => {
                const preCount = statsMap[c.nombre] || 0;
                const preBadge = preCount > 0
                    ? `<span class="interest-pill"><i class="bi bi-people"></i> ${preCount} preinscripto${preCount === 1 ? '' : 's'}</span>`
                    : '';
                return `
                    <article class="schedule-row">
                        <div>
                            <h4 class="course-main-title">${escapeHtml(c.nombre)}</h4>
                            <div class="course-meta-inline">
                                ${c.codigo && c.codigo !== 'A confirmar' ? `<span class="code-pill">N° ${escapeHtml(c.codigo)}</span>` : ''}
                                <span class="code-pill">${escapeHtml(c.horas || '')}</span>
                                ${c.turno && c.turno !== 'A confirmar' ? `<span class="turno-pill">Turno ${escapeHtml(c.turno)}</span>` : ''}
                                ${preBadge}
                            </div>
                        </div>
                        <div class="schedule-col">
                            <strong><i class="bi bi-calendar3"></i> ${escapeHtml(c.dias)}</strong>
                            <span class="sub"><i class="bi bi-clock"></i> ${escapeHtml(c.horario)} · ${escapeHtml(c.inicio_fin)}</span>
                        </div>
                        <div class="schedule-col">
                            <strong>${escapeHtml(c.instructor)}</strong>
                            <span class="sub">Req: ${escapeHtml(c.requisitos)}</span>
                        </div>
                        <div>
                            <button type="button" class="btn-select-course" data-select-curso="${escapeHtml(c.nombre)}">
                                Elegir curso <i class="bi bi-arrow-right-short"></i>
                            </button>
                        </div>
                    </article>
                `;
            }).join('');

            return `
                <div class="familia-group">
                    <div class="familia-heading">
                        <h3>${escapeHtml(fam)}</h3>
                        <span class="familia-badge">${groups[fam].length} trayecto${groups[fam].length === 1 ? '' : 's'}</span>
                    </div>
                    <div class="schedule-list">
                        ${rows}
                    </div>
                </div>
            `;
        }).join('');

        coursesListEl.querySelectorAll('[data-select-curso]').forEach(btn => {
            btn.addEventListener('click', () => {
                const courseName = btn.getAttribute('data-select-curso');
                chooseCourse(courseName, true);
            });
        });
    }

    function chooseCourse(courseName, shouldScroll) {
        const course = allCourses.find(c => c.nombre === courseName);
        if (selectCurso) selectCurso.value = courseName || '';
        if (course) {
            if (inputCodigo) inputCodigo.value = course.codigo || '';
            if (inputFamilia) inputFamilia.value = course.familia || '';
            if (inputTurno) inputTurno.value = course.turno || '';
            if (inputHorarios) inputHorarios.value = `${course.dias} · ${course.horario}`;
            if (selectedLabel) {
                selectedLabel.textContent = `${course.nombre} (${course.dias} · ${course.horario} · ${course.familia})`;
            }
        } else {
            if (inputCodigo) inputCodigo.value = '';
            if (inputFamilia) inputFamilia.value = '';
            if (inputTurno) inputTurno.value = '';
            if (inputHorarios) inputHorarios.value = '';
            if (selectedLabel) {
                selectedLabel.textContent = 'Seleccioná un curso de la lista de abajo o desde la grilla superior.';
            }
        }
        if (shouldScroll) {
            const target = document.getElementById('preinscripcion');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    if (selectCurso) {
        selectCurso.addEventListener('change', (e) => {
            chooseCourse(e.target.value, false);
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderCourses();
        });
    }

    turnoBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            turnoBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTurno = btn.getAttribute('data-turno') || 'todos';
            renderCourses();
        });
    });

    // File input status previews
    [
        ['file-dni-frente', 'status-dni-frente'],
        ['file-dni-dorso', 'status-dni-dorso'],
        ['file-analitico', 'status-analitico']
    ].forEach(([inputId, statusId]) => {
        const inp = document.getElementById(inputId);
        const st = document.getElementById(statusId);
        if (inp && st) {
            inp.addEventListener('change', () => {
                const f = inp.files && inp.files[0];
                if (!f) {
                    st.textContent = '';
                    return;
                }
                const mb = (f.size / (1024 * 1024)).toFixed(2);
                st.textContent = f.size > 8 * 1024 * 1024
                    ? `Archivo muy pesado (${mb} MB). Máximo 8 MB.`
                    : `Adjunto: ${f.name} (${mb} MB)`;
            });
        }
    });

    function showFeedback(type, html) {
        if (!feedbackEl) return;
        feedbackEl.className = `alert-box show ${type === 'success' ? 'alert-success' : 'alert-error'}`;
        feedbackEl.innerHTML = html;
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!submitBtn) return;
            const prevHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Enviando preinscripción...';
            if (feedbackEl) feedbackEl.className = 'alert-box';

            try {
                const formData = new FormData(form);
                let res = null;
                let result = null;

                // Intentar primero la API serverless (Netlify Functions + Neon).
                // El fallback a Netlify Forms solo aplica si la API no responde.
                try {
                    res = await fetch('api/preinscripciones', {
                        method: 'POST',
                        body: formData
                    });
                    if (res.status !== 404 && res.status !== 405) {
                        result = await res.json();
                    } else {
                        res = null;
                    }
                } catch (e) {
                    res = null;
                }

                if (!res) {
                    const netlifyRes = await fetch('/', {
                        method: 'POST',
                        body: formData
                    });
                    if (!netlifyRes.ok) {
                        showFeedback('error', '<strong>No se pudo registrar:</strong> Error al enviar el formulario.');
                        return;
                    }
                    result = { comprobante: 'EXPO-WEB' };
                } else if (!res.ok) {
                    showFeedback('error', `<strong>No se pudo registrar:</strong> ${escapeHtml((result && result.error) || 'Error inesperado.')}`);
                    return;
                }

                const curso = selectCurso ? selectCurso.value : '';
                const horarios = inputHorarios ? inputHorarios.value : '';
                showFeedback('success', `
                    <h3 style="margin:0 0 0.4rem; font-family: var(--font-serif);">¡Preinscripción confirmada!</h3>
                    <span class="comprobante-code">Comprobante: ${escapeHtml((result && result.comprobante) || 'PRE-' + (result && result.id))}</span>
                    <p style="margin:0.4rem 0 0;">
                        Registramos tu interés en <strong>${escapeHtml(curso)}</strong> (${escapeHtml(horarios)}).<br>
                        Recordá que la inscripción presencial definitiva será del <strong>15/02 al 26/02</strong> en el día y horario del curso elegido en Calle 56 esq. 135, Los Hornos.
                    </p>
                `);
                form.reset();
                chooseCourse('', false);
                ['status-dni-frente', 'status-dni-dorso', 'status-analitico'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = '';
                });
                fetch('api/preinscripciones?stats=1')
                    .then(r => r.ok ? r.json() : [])
                    .then(stats => {
                        statsMap = {};
                        if (Array.isArray(stats)) {
                            stats.forEach(item => { statsMap[item.curso_nombre] = parseInt(item.total, 10) || 0; });
                        }
                        renderCourses();
                    })
                    .catch(() => {});
            } catch (err) {
                showFeedback('error', '<strong>Error de conexión:</strong> no se pudo enviar la preinscripción. Intentá nuevamente.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = prevHtml;
            }
        });
    }

    loadData();
})();
