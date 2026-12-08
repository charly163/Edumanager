import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { hashPassword, verifyPassword } from '../lib/auth.js';
import { ok, created, badRequest, unauthorized, readJson, methodNotAllowed } from '../lib/http.js';

const ROLES = ['admin', 'profesor'];

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();
    const url = new URL(req.url);

    if (req.method === 'GET') {
        const { rows } = await query(
            'SELECT id_usuario, usuario, nombre, rol, fecha_creacion FROM usuarios ORDER BY fecha_creacion DESC'
        );
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.usuario || !data.nombre || !data.rol || !data.password) {
            return badRequest('Faltan campos: usuario, nombre, rol y password.');
        }
        if (!ROLES.includes(data.rol)) {
            return badRequest('Rol inválido. Debe ser admin o profesor.');
        }
        try {
            const hash = hashPassword(data.password);
            const { rows } = await query(
                `INSERT INTO usuarios (usuario, nombre, rol, password_hash)
                 VALUES ($1,$2,$3,$4) RETURNING id_usuario, usuario, nombre, rol`,
                [data.usuario, data.nombre, data.rol, hash]
            );
            return created({ message: 'Usuario creado correctamente.', id: rows[0].id_usuario });
        } catch (e) {
            if (e.code === '23505') {
                return badRequest('El usuario ya existe.');
            }
            return badRequest('Error al crear usuario: ' + e.message);
        }
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_usuario) return badRequest('Falta id_usuario.');
        const updates = [];
        const values = [];
        let idx = 1;
        if (data.nombre) { updates.push(`nombre = $${idx++}`); values.push(data.nombre); }
        if (data.rol && ROLES.includes(data.rol)) { updates.push(`rol = $${idx++}`); values.push(data.rol); }
        if (data.password) { updates.push(`password_hash = $${idx++}`); values.push(hashPassword(data.password)); }
        if (updates.length === 0) return badRequest('No hay campos para actualizar.');
        values.push(data.id_usuario);
        await query(
            `UPDATE usuarios SET ${updates.join(', ')} WHERE id_usuario = $${idx}`,
            values
        );
        return ok({ message: 'Usuario actualizado.' });
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const id = data.id_usuario ?? url.searchParams.get('id');
        if (!id) return badRequest('ID no proporcionado.');
        await query('DELETE FROM usuarios WHERE id_usuario = $1', [id]);
        return ok({ message: 'Usuario eliminado.' });
    }

    return methodNotAllowed();
};
