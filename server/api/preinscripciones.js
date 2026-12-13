import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { putFile, fileExtension, ALLOWED_DOC_EXTENSIONS, MAX_FILE_BYTES } from '../lib/blobs.js';
import { ok, created, badRequest, unauthorized, readJson, json, methodNotAllowed } from '../lib/http.js';
import crypto from 'crypto';
import * as XLSX from 'xlsx';

const ESTADOS = ['pendiente', 'revisada', 'confirmada', 'en_lista_espera', 'descartada'];

function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

async function saveDoc(formData, fieldName) {
    const file = formData.get(fieldName);
    if (!file || typeof file === 'string' || file.size === 0) return null;
    if (file.size > MAX_FILE_BYTES) {
        throw new Error(`El archivo '${fieldName}' supera el tamaño máximo de 8 MB.`);
    }
    const ext = fileExtension(file.name);
    if (!ALLOWED_DOC_EXTENSIONS.includes(ext)) {
        throw new Error(`Formato no permitido en '${fieldName}'. Usa JPG, PNG, WEBP o PDF.`);
    }
    const rand = Math.random().toString(16).slice(2, 10);
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    const key = `preinscripciones/${fieldName}_${stamp}_${rand}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    return putFile(key, buffer);
}

export default async (req) => {
    const url = new URL(req.url);
    const isStats = url.searchParams.has('stats');

    // ---- GET ----
    if (req.method === 'GET') {
        if (isStats) {
            // Público: la landing Expo muestra cupos por curso.
            const { rows } = await query(`
                SELECT curso_nombre, COUNT(*)::int AS total
                FROM preinscripciones
                WHERE estado != 'descartada'
                GROUP BY curso_nombre
                ORDER BY total DESC`);
            return ok(rows);
        }
        if (!requireAuth(req)) return unauthorized();
        const estado = url.searchParams.get('estado');
        const curso = url.searchParams.get('curso');
        const dni = url.searchParams.get('dni');
        let sql = 'SELECT * FROM preinscripciones WHERE 1=1';
        const params = [];
        if (estado) { params.push(estado); sql += ` AND estado = $${params.length}`; }
        if (curso) { params.push(`%${curso}%`); sql += ` AND curso_nombre LIKE $${params.length}`; }
        if (dni) { params.push(dni.trim()); sql += ` AND dni = $${params.length}`; }
        sql += ' ORDER BY fecha_creacion DESC';
        const { rows } = await query(sql, params);
        return ok(rows);
    }

    // ---- Subida de documentos por token (público) ----
    // Debe evaluarse ANTES del POST genérico: si no, el form-data (que solo
    // trae archivos) cae en la validación de campos y rechaza la subida.
    if (url.pathname.endsWith('/upload-docs') && req.method === 'POST') {
        const token = url.searchParams.get('token');
        if (!token) return badRequest('Falta el token de subida.');
        const { rows } = await query(
            'SELECT id_preinscripcion FROM preinscripciones WHERE token_subida_docs = $1',
            [token]
        );
        if (!rows.length) return badRequest('Token inválido o expirado.');
        const id = rows[0].id_preinscripcion;

        const contentType = req.headers.get('content-type') || '';
        if (!contentType.includes('multipart/form-data')) {
            return badRequest('Se requiere multipart/form-data.');
        }
        const formData = await req.formData();
        try {
            const dniFrenteUrl = await saveDoc(formData, 'dni_frente');
            const dniDorsoUrl = await saveDoc(formData, 'dni_dorso');
            const analiticoUrl = await saveDoc(formData, 'analitico');
            const updates = [];
            const values = [];
            let idx = 1;
            if (dniFrenteUrl) { updates.push(`dni_frente_url = $${idx++}`); values.push(dniFrenteUrl); }
            if (dniDorsoUrl) { updates.push(`dni_dorso_url = $${idx++}`); values.push(dniDorsoUrl); }
            if (analiticoUrl) { updates.push(`analitico_url = $${idx++}`); values.push(analiticoUrl); }
            if (updates.length === 0) return badRequest('No se enviaron archivos.');
            values.push(id);
            await query(
                `UPDATE preinscripciones SET ${updates.join(', ')} WHERE id_preinscripcion = $${idx}`,
                values
            );
            return ok({ message: 'Documentos subidos correctamente.' });
        } catch (e) {
            return badRequest(e.message);
        }
    }

    // ---- POST (público: formulario de la landing) ----
    if (req.method === 'POST') {
        const contentType = req.headers.get('content-type') || '';
        let data;
        let formData = null;
        if (contentType.includes('multipart/form-data')) {
            formData = await req.formData();
            data = {};
            for (const [k, v] of formData.entries()) {
                if (typeof v === 'string') data[k] = v;
            }
        } else {
            data = await readJson(req);
        }

        const clean = (v) => (v == null ? '' : String(v).trim());
        const nombre = clean(data.nombre);
        const apellido = clean(data.apellido);
        const dni = clean(data.dni).replace(/\D+/g, '');
        const correo = clean(data.correo_electronico);
        const telefono = clean(data.telefono);
        const cursoNombre = clean(data.curso_nombre);

        if (!nombre || !apellido || !dni || !correo || !telefono || !cursoNombre) {
            return badRequest('Completá los campos obligatorios: Nombre, Apellido, DNI, Email, Teléfono y Curso.');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return badRequest('El correo electrónico ingresado no es válido.');
        }

        const { rows: existing } = await query(
            `SELECT id_preinscripcion FROM preinscripciones
             WHERE dni = $1 AND curso_nombre = $2 AND estado != 'descartada' LIMIT 1`,
            [dni, cursoNombre]
        );
        if (existing.length) {
            return json({
                error: `Ya existe una preinscripción registrada con el DNI ${dni} para "${cursoNombre}" (N° PRE-${existing[0].id_preinscripcion}).`,
                id: existing[0].id_preinscripcion,
            }, 409);
        }

        let dniFrenteUrl = null, dniDorsoUrl = null, analiticoUrl = null;
        const tokenSubida = generateToken();
        if (formData) {
            try {
                dniFrenteUrl = await saveDoc(formData, 'dni_frente');
                dniDorsoUrl = await saveDoc(formData, 'dni_dorso');
                analiticoUrl = await saveDoc(formData, 'analitico');
            } catch (e) {
                return badRequest(e.message);
            }
        }

        try {
            const { rows } = await query(
                `INSERT INTO preinscripciones (
                    nombre, apellido, dni, cuil, sexo, correo_electronico, telefono,
                    domicilio, localidad, fecha_nacimiento, nivel_estudios,
                    curso_codigo, curso_nombre, familia_profesional, turno_preferido, dias_horarios,
                    dni_frente_url, dni_dorso_url, analitico_url, token_subida_docs, observaciones, estado
                ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'pendiente')
                RETURNING id_preinscripcion`,
                [
                    nombre, apellido, dni,
                    clean(data.cuil) || null,
                    clean(data.sexo) || null,
                    correo, telefono,
                    clean(data.domicilio) || null,
                    clean(data.localidad) || null,
                    clean(data.fecha_nacimiento) || null,
                    clean(data.nivel_estudios) || null,
                    clean(data.curso_codigo) || null,
                    cursoNombre,
                    clean(data.familia_profesional) || null,
                    clean(data.turno_preferido) || null,
                    clean(data.dias_horarios) || null,
                    dniFrenteUrl, dniDorsoUrl, analiticoUrl,
                    tokenSubida,
                    clean(data.observaciones) || null,
                ]
            );
            const newId = rows[0].id_preinscripcion;
            return created({
                message: '¡Preinscripción registrada con éxito!',
                id: newId,
                comprobante: `PRE-2027-${String(newId).padStart(4, '0')}`,
            });
        } catch (e) {
            return json({ error: 'Error al guardar la preinscripción: ' + e.message }, 500);
        }
    }

    // ---- PUT (protegido) ----
    if (req.method === 'PUT') {
        if (!requireAuth(req)) return unauthorized();
        const data = await readJson(req);
        const id = data.id_preinscripcion;
        if (!id) return badRequest('Falta id_preinscripcion.');

        if (data.action === 'convertir_alumno') {
            const { rows } = await query('SELECT * FROM preinscripciones WHERE id_preinscripcion = $1', [id]);
            const pre = rows[0];
            if (!pre) return json({ error: 'Preinscripción no encontrada.' }, 404);
            try {
                const ins = await query(
                    `INSERT INTO alumnos (
                        nombre, apellido, dni, cuil, sexo, correo_electronico,
                        telefono, domicilio, localidad, fecha_nacimiento, nivel_estudios
                    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
                    ON CONFLICT (dni) DO UPDATE SET
                        nombre = EXCLUDED.nombre,
                        apellido = EXCLUDED.apellido,
                        telefono = COALESCE(EXCLUDED.telefono, alumnos.telefono),
                        domicilio = COALESCE(EXCLUDED.domicilio, alumnos.domicilio),
                        localidad = COALESCE(EXCLUDED.localidad, alumnos.localidad),
                        nivel_estudios = COALESCE(EXCLUDED.nivel_estudios, alumnos.nivel_estudios)
                    RETURNING id_alumno`,
                    [
                        pre.nombre, pre.apellido, pre.dni, pre.cuil, pre.sexo,
                        pre.correo_electronico, pre.telefono, pre.domicilio,
                        pre.localidad, pre.fecha_nacimiento, pre.nivel_estudios,
                    ]
                );
                const idAlumno = ins.rows[0].id_alumno;
                await query(
                    `UPDATE preinscripciones SET estado = 'confirmada', id_alumno_convertido = $1
                     WHERE id_preinscripcion = $2`,
                    [idAlumno, id]
                );
                return ok({ message: `Preinscripto pasado a padrón de Alumnos (ID #${idAlumno}).`, id_alumno: idAlumno });
            } catch (e) {
                return badRequest('No se pudo convertir a alumno: ' + e.message);
            }
        }

        const estado = data.estado;
        const obs = data.observaciones ?? null;
        if (!estado || !ESTADOS.includes(estado)) {
            return badRequest('Estado inválido.');
        }
        await query(
            'UPDATE preinscripciones SET estado = $1, observaciones = $2 WHERE id_preinscripcion = $3',
            [estado, obs, id]
        );
        return ok({ message: 'Preinscripción actualizada.' });
    }

    // ---- Exportar por curso (protegido) ----
    if (url.pathname.endsWith('/export') && req.method === 'GET') {
        if (!requireAuth(req)) return unauthorized();
        const curso = url.searchParams.get('curso');
        if (!curso) return badRequest('Falta el parámetro curso.');
        const { rows } = await query(
            `SELECT
                id_preinscripcion,
                nombre,
                apellido,
                dni,
                cuil,
                sexo,
                correo_electronico,
                telefono,
                domicilio,
                localidad,
                fecha_nacimiento,
                nivel_estudios,
                curso_codigo,
                curso_nombre,
                familia_profesional,
                turno_preferido,
                dias_horarios,
                estado,
                observaciones,
                fecha_creacion
            FROM preinscripciones
            WHERE curso_nombre = $1
            ORDER BY fecha_creacion DESC`,
            [curso]
        );
        const data = rows.map(r => ({
            'N° Preinscripción': r.id_preinscripcion,
            'Nombre': r.nombre,
            'Apellido': r.apellido,
            'DNI': r.dni,
            'CUIL': r.cuil || '',
            'Sexo': r.sexo || '',
            'Email': r.correo_electronico,
            'Teléfono': r.telefono,
            'Domicilio': r.domicilio || '',
            'Localidad': r.localidad || '',
            'Fecha Nacimiento': r.fecha_nacimiento || '',
            'Nivel Estudios': r.nivel_estudios || '',
            'Código Curso': r.curso_codigo || '',
            'Curso': r.curso_nombre,
            'Familiar Profesional': r.familia_profesional || '',
            'Turno Preferido': r.turno_preferido || '',
            'Días Horarios': r.dias_horarios || '',
            'Estado': r.estado,
            'Observaciones': r.observaciones || '',
            'Fecha Creación': r.fecha_creacion,
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Preinscripciones');
        // Generar base64 y copiar a un Uint8Array propio: el Buffer directo de
        // XLSX.write viaja sobre un ArrayBuffer del pool de Node y el runtime
        // serverless puede dañar el binario (Excel lo detecta como corrupto).
        const b64 = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });
        const bytes = Uint8Array.from(Buffer.from(b64, 'base64'));
        return new Response(bytes, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="preinscripciones-${curso.replace(/[^a-z0-9]/gi, '-')}.xlsx"`,
            },
        });
    }

    // ---- DELETE (protegido) ----
    if (req.method === 'DELETE') {
        if (!requireAuth(req)) return unauthorized();
        const data = await readJson(req);
        const id = data.id_preinscripcion ?? url.searchParams.get('id');
        if (!id) return badRequest('ID no proporcionado.');
        await query('DELETE FROM preinscripciones WHERE id_preinscripcion = $1', [id]);
        return ok({ message: 'Preinscripción eliminada.' });
    }

    return methodNotAllowed();
};
