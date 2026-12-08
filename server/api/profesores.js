import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, created, badRequest, unauthorized, readJson, methodNotAllowed } from '../lib/http.js';

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();

    if (req.method === 'GET') {
        const { rows } = await query('SELECT * FROM profesores ORDER BY apellido ASC, nombre ASC');
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.nombre || !data.apellido || !data.correo_electronico) {
            return badRequest('Datos incompletos. Se requiere nombre, apellido y correo electrónico.');
        }
        try {
            const { rows } = await query(
                `INSERT INTO profesores (nombre, apellido, especialidad, correo_electronico, telefono)
                 VALUES ($1,$2,$3,$4,$5) RETURNING id_profesor`,
                [data.nombre, data.apellido, data.especialidad ?? null, data.correo_electronico, data.telefono ?? null]
            );
            return created({ message: 'Profesor creado correctamente.', id: rows[0].id_profesor });
        } catch (e) {
            return badRequest(`Error al crear profesor. Detalle: ${e.message}`);
        }
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_profesor || !data.nombre || !data.apellido || !data.correo_electronico) {
            return badRequest('Datos incompletos.');
        }
        try {
            await query(
                `UPDATE profesores SET nombre=$1, apellido=$2, especialidad=$3, correo_electronico=$4, telefono=$5
                 WHERE id_profesor=$6`,
                [data.nombre, data.apellido, data.especialidad ?? null, data.correo_electronico, data.telefono ?? null, data.id_profesor]
            );
            return ok({ message: 'Profesor actualizado.' });
        } catch (e) {
            return badRequest('Error al actualizar.');
        }
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const url = new URL(req.url);
        const id = data.id_profesor ?? url.searchParams.get('id');
        if (!id) return badRequest('ID de profesor no proporcionado.');
        await query('DELETE FROM profesores WHERE id_profesor=$1', [id]);
        return ok({ message: 'Profesor eliminado.' });
    }

    return methodNotAllowed();
};

