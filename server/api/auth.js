import { query } from '../lib/db.js';
import {
    signSession, verifyPassword, getSession, hashPassword,
    sessionCookieHeader, clearSessionCookieHeader,
} from '../lib/auth.js';
import { json, readJson, badRequest, unauthorized } from '../lib/http.js';

function actionOf(req) {
    // /api/auth/login -> 'login'  (también funciona /.netlify/functions/api/auth/login)
    const parts = new URL(req.url).pathname.split('/').filter(Boolean);
    const i = parts.indexOf('auth');
    return i >= 0 ? parts[i + 1] || '' : '';
}

export default async (req) => {
    const action = actionOf(req);

    if (action === 'login' && req.method === 'POST') {
        const { usuario, password } = await readJson(req);
        if (!usuario || !password) {
            return badRequest('Se requiere usuario y contraseña.');
        }
        const { rows } = await query(
            'SELECT id_usuario, usuario, nombre, rol, password_hash FROM usuarios WHERE usuario = $1',
            [String(usuario).trim()]
        );
        const user = rows[0];
        if (!user || !verifyPassword(String(password), user.password_hash)) {
            return json({ error: 'Usuario o contraseña incorrectos.' }, 401);
        }
        const token = signSession(user);
        return json(
            { usuario: user.usuario, nombre: user.nombre, rol: user.rol },
            200,
            { 'Set-Cookie': sessionCookieHeader(token) }
        );
    }

    if (action === 'logout' && req.method === 'POST') {
        return json({ message: 'Sesión cerrada.' }, 200, { 'Set-Cookie': clearSessionCookieHeader() });
    }

    if (action === 'me' && req.method === 'GET') {
        const session = getSession(req);
        if (!session) return unauthorized();
        return json({ usuario: session.usuario, nombre: session.nombre, rol: session.rol });
    }

    if (action === 'check-users' && req.method === 'GET') {
        const { rows } = await query('SELECT COUNT(*)::int AS total FROM usuarios');
        return json({ hasUsers: rows[0].total > 0 });
    }

    if (action === 'register' && req.method === 'POST') {
        const { rows } = await query('SELECT COUNT(*)::int AS total FROM usuarios');
        if (rows[0].total > 0) {
            return json({ error: 'Registro deshabilitado: ya existen usuarios.' }, 403);
        }
        const { usuario, nombre, password } = await readJson(req);
        if (!usuario || !nombre || !password) {
            return badRequest('Se requiere usuario, nombre y contraseña.');
        }
        if (password.length < 6) {
            return badRequest('La contraseña debe tener al menos 6 caracteres.');
        }
        try {
            const hash = hashPassword(password);
            const { rows: newUser } = await query(
                `INSERT INTO usuarios (usuario, nombre, rol, password_hash)
                 VALUES ($1,$2,'admin',$3) RETURNING id_usuario, usuario, nombre, rol`,
                [usuario, nombre, hash]
            );
            const user = newUser[0];
            const token = signSession(user);
            return json(
                { usuario: user.usuario, nombre: user.nombre, rol: user.rol },
                201,
                { 'Set-Cookie': sessionCookieHeader(token) }
            );
        } catch (e) {
            if (e.code === '23505') {
                return badRequest('El usuario ya existe.');
            }
            return badRequest('Error al crear usuario: ' + e.message);
        }
    }

    return json({ error: 'No encontrado.' }, 404);
};
