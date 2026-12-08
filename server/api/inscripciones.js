import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, created, badRequest, unauthorized, readJson, isPgUniqueViolation, methodNotAllowed } from '../lib/http.js';

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();
    const url = new URL(req.url);

    if (req.method === 'GET') {
        const id_curso = url.searchParams.get('id_curso');
        let sql = `
            SELECT i.*,
                   a.nombre AS alumno_nombre, a.apellido AS alumno_apellido, a.dni AS alumno_dni,
                   c.nombre AS curso_nombre
            FROM inscripciones i
            JOIN alumnos a ON i.id_alumno = a.id_alumno
            JOIN cursos c ON i.id_curso = c.id_curso`;
        const params = [];
        if (id_curso) {
            params.push(id_curso);
            sql += ` WHERE i.id_curso = $${params.length}`;
        }
        sql += ' ORDER BY i.fecha_creacion DESC';
        const { rows } = await query(sql, params);
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.id_alumno || !data.id_curso) {
            return badRequest('Se requiere id_alumno e id_curso.');
        }
        try {
            const { rows } = await query(
                `INSERT INTO inscripciones (id_alumno, id_curso, fecha_inscripcion, estado, observaciones)
                 VALUES ($1,$2,COALESCE($3::date, CURRENT_DATE),$4,$5) RETURNING id_inscripcion`,
                [data.id_alumno, data.id_curso, data.fecha_inscripcion ?? null, data.estado ?? 'activa', data.observaciones ?? null]
            );
            return created({ message: 'Inscripción registrada.', id: rows[0].id_inscripcion });
        } catch (e) {
            if (isPgUniqueViolation(e)) {
                return badRequest('El alumno ya está inscripto en ese curso.');
            }
            return badRequest(`Error al registrar inscripción: ${e.message}`);
        }
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_inscripcion || !data.estado) {
            return badRequest('Se requiere id_inscripcion y estado.');
        }
        await query(
            'UPDATE inscripciones SET estado=$1, observaciones=$2 WHERE id_inscripcion=$3',
            [data.estado, data.observaciones ?? null, data.id_inscripcion]
        );
        return ok({ message: 'Inscripción actualizada.' });
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const id = data.id_inscripcion ?? url.searchParams.get('id');
        if (!id) return badRequest('ID no proporcionado.');
        await query('DELETE FROM inscripciones WHERE id_inscripcion=$1', [id]);
        return ok({ message: 'Inscripción eliminada.' });
    }

    return methodNotAllowed();
};

