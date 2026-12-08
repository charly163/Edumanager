import { query } from '../lib/db.js';
import {
    signSession, verifyPassword, getSession,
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

    return json({ error: 'No encontrado.' }, 404);
};
