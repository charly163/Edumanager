import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, created, badRequest, unauthorized, readJson, methodNotAllowed } from '../lib/http.js';

function normalizeOptionalDate(value) {
    if (typeof value !== 'string') return value ?? null;
    return value.trim() || null;
}

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();
    const url = new URL(req.url);

    if (req.method === 'GET') {
        const { rows } = await query(`
            SELECT p.*, a.nombre AS alumno_nombre, a.apellido AS alumno_apellido, a.dni AS alumno_dni,
                   c.nombre AS curso_nombre, c.nro_curso
            FROM pagos p
            JOIN alumnos a ON p.id_alumno = a.id_alumno
            LEFT JOIN cursos c ON p.id_curso = c.id_curso
            ORDER BY p.fecha_pago DESC`);
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.id_alumno || !data.monto || !data.concepto) {
            return badRequest('Se requiere id_alumno, monto y concepto.');
        }
        try {
            const { rows } = await query(
                `INSERT INTO pagos (id_alumno, id_curso, monto, concepto, fecha_pago, metodo_pago, estado, observaciones)
                 VALUES ($1,$2,$3,$4,COALESCE($5::date, CURRENT_DATE),$6,$7,$8) RETURNING id_pago`,
                [
                    data.id_alumno, data.id_curso ?? null, data.monto, data.concepto, normalizeOptionalDate(data.fecha_pago),
                    data.metodo_pago ?? 'efectivo', data.estado ?? 'pagado', data.observaciones ?? null,
                ]
            );
            return created({ message: 'Pago registrado.', id: rows[0].id_pago });
        } catch (e) {
            return badRequest(`Error al registrar pago: ${e.message}`);
        }
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_pago) return badRequest('Se requiere id_pago.');
        try {
            await query(
                `UPDATE pagos SET id_curso=$1, monto=$2, concepto=$3, fecha_pago=COALESCE($4::date, CURRENT_DATE),
                    metodo_pago=$5, estado=$6, observaciones=$7
                 WHERE id_pago=$8`,
                [
                    data.id_curso ?? null, data.monto, data.concepto, normalizeOptionalDate(data.fecha_pago),
                    data.metodo_pago ?? 'efectivo', data.estado ?? 'pagado', data.observaciones ?? null,
                    data.id_pago,
                ]
            );
            return ok({ message: 'Pago actualizado.' });
        } catch (e) {
            return badRequest(`Error al actualizar pago: ${e.message}`);
        }
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const id = data.id_pago ?? url.searchParams.get('id');
        if (!id) return badRequest('ID no proporcionado.');
        await query('DELETE FROM pagos WHERE id_pago=$1', [id]);
        return ok({ message: 'Pago eliminado.' });
    }

    return methodNotAllowed();
};

