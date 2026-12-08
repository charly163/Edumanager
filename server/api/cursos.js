import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, created, badRequest, unauthorized, readJson, methodNotAllowed } from '../lib/http.js';

const FIELDS = ['nombre','nro_curso','anio','descripcion','id_profesor_asignado','capacidad','aula','dias_horarios','planificacion_pdf_url'];

function vals(data) {
    return [
        data.nombre,
        data.nro_curso ?? null,
        data.anio ?? null,
        data.descripcion ?? null,
        data.id_profesor_asignado ?? null,
        data.capacidad ?? 30,
        data.aula ?? null,
        data.dias_horarios ?? null,
        data.planificacion_pdf_url ?? null,
    ];
}

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();

    if (req.method === 'GET') {
        const { rows } = await query(`
            SELECT c.*, p.nombre AS profesor_nombre, p.apellido AS profesor_apellido
            FROM cursos c LEFT JOIN profesores p ON c.id_profesor_asignado = p.id_profesor
            ORDER BY c.nombre ASC`);
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.nombre) return badRequest('Datos incompletos. Se requiere nombre.');
        try {
            const { rows } = await query(
                `INSERT INTO cursos (${FIELDS.join(',')}) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id_curso`,
                vals(data)
            );
            return created({ message: 'Curso creado correctamente.', id: rows[0].id_curso });
        } catch (e) {
            return badRequest(`Error al crear curso. Detalle: ${e.message}`);
        }
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_curso || !data.nombre) return badRequest('Datos incompletos.');
        try {
            await query(
                `UPDATE cursos SET nombre=$1, nro_curso=$2, anio=$3, descripcion=$4,
                    id_profesor_asignado=$5, capacidad=$6, aula=$7, dias_horarios=$8, planificacion_pdf_url=$9
                 WHERE id_curso=$10`,
                [...vals(data), data.id_curso]
            );
            return ok({ message: 'Curso actualizado.' });
        } catch (e) {
            return badRequest(`Error al actualizar. Detalle: ${e.message}`);
        }
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const url = new URL(req.url);
        const id = data.id_curso ?? url.searchParams.get('id');
        if (!id) return badRequest('ID de curso no proporcionado.');
        await query('DELETE FROM cursos WHERE id_curso=$1', [id]);
        return ok({ message: 'Curso eliminado.' });
    }

    return methodNotAllowed();
};

