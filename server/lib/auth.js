import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const SESSION_COOKIE = 'edumanager_session';
const MAX_AGE_SECONDS = 12 * 60 * 60; // 12 horas

function secret() {
    const s = process.env.JWT_SECRET;
    if (!s) throw new Error('JWT_SECRET no está configurado.');
    return s;
}

export function hashPassword(plain) {
    return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain, hash) {
    return bcrypt.compareSync(plain, hash);
}

export function signSession(user) {
    return jwt.sign(
        { sub: user.id_usuario, usuario: user.usuario, nombre: user.nombre, rol: user.rol },
        secret(),
        { expiresIn: MAX_AGE_SECONDS }
    );
}

export function verifySession(token) {
    try {
        return jwt.verify(token, secret());
    } catch {
        return null;
    }
}

function parseCookies(req) {
    const header = req.headers.get('cookie') || '';
    const cookies = {};
    header.split(';').forEach(part => {
        const idx = part.indexOf('=');
        if (idx > -1) cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    });
    return cookies;
}

export function getSession(req) {
    const token = parseCookies(req)[SESSION_COOKIE];
    return token ? verifySession(token) : null;
}

export function sessionCookieHeader(token) {
    return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE_SECONDS}`;
}

export function clearSessionCookieHeader() {
    return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

/**
 * Devuelve el payload del usuario si la request está autenticada, o null.
 */
export function requireAuth(req) {
    return getSession(req);
}
