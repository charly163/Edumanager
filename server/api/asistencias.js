import { query, transaction } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, badRequest, unauthorized, readJson, methodNotAllowed } from '../lib/http.js';

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();
    const url = new URL(req.url);
    const id_curso = url.searchParams.get('id_curso');
    const fecha = url.searchParams.get('fecha');

    if (req.method === 'GET') {
        if (id_curso && fecha) {
            const { rows } = await query(
                `SELECT a.id_alumno, a.nombre, a.apellido, a.dni,
                        COALESCE(ast.estado, 'presente') AS estado,
                        ast.observaciones, ast.id_asistencia
                 FROM alumnos a
                 INNER JOIN inscripciones i ON i.id_alumno = a.id_alumno
                        AND i.id_curso = $1 AND i.estado = 'activa'
                 LEFT JOIN asistencias ast ON ast.id_alumno = a.id_alumno
                        AND ast.id_curso = $1 AND ast.fecha = $2
                 ORDER BY a.apellido, a.nombre`,
                [id_curso, fecha]
            );
            return ok(rows);
        }
        if (id_curso) {
            const { rows } = await query(
                `SELECT ast.fecha, COUNT(*) AS total,
                        COUNT(*) FILTER (WHERE ast.estado = 'presente') AS presentes,
                        COUNT(*) FILTER (WHERE ast.estado = 'ausente') AS ausentes,
                        COUNT(*) FILTER (WHERE ast.estado = 'justificado') AS justificados
                 FROM asistencias ast
                 WHERE ast.id_curso = $1
                 GROUP BY ast.fecha
                 ORDER BY ast.fecha DESC`,
                [id_curso]
            );
            return ok(rows);
        }
        const { rows } = await query(
            `SELECT ast.*, a.nombre AS alumno_nombre, a.apellido AS alumno_apellido, a.dni AS alumno_dni,
                    c.nombre AS curso_nombre
             FROM asistencias ast
             JOIN alumnos a ON a.id_alumno = ast.id_alumno
             JOIN cursos c ON c.id_curso = ast.id_curso
             ORDER BY ast.fecha DESC`
        );
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.id_curso || !data.fecha || !Array.isArray(data.registros)) {
            return badRequest('Se requieren id_curso, fecha y registros.');
        }
        try {
            await transaction(async (client) => {
                for (const r of data.registros) {
                    await client.query(
                        `INSERT INTO asistencias (id_alumno, id_curso, fecha, estado, observaciones)
                         VALUES ($1,$2,$3,$4,$5)
                         ON CONFLICT (id_alumno, id_curso, fecha)
                         DO UPDATE SET estado = EXCLUDED.estado, observaciones = EXCLUDED.observaciones`,
                        [r.id_alumno, data.id_curso, data.fecha, r.estado ?? 'presente', r.observaciones ?? null]
                    );
                }
            });
            return ok({ message: 'Asistencia guardada correctamente.', total: data.registros.length });
        } catch (e) {
            return json({ error: 'Error al guardar: ' + e.message }, 500);
        }
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        if (!data.id_asistencia) return badRequest('Se requiere id_asistencia.');
        await query('DELETE FROM asistencias WHERE id_asistencia = $1', [data.id_asistencia]);
        return ok({ message: 'Registro eliminado.' });
    }

    return methodNotAllowed();
};

