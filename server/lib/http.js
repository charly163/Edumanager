export function json(data, status = 200, headers = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json; charset=UTF-8', ...headers },
    });
}

export function ok(data) {
    return json(data, 200);
}

export function created(data) {
    return json(data, 201);
}

export function badRequest(message) {
    return json({ error: message }, 400);
}

export function unauthorized(message = 'No autenticado.') {
    return json({ error: message }, 401);
}

export function notFound(message = 'No encontrado.') {
    return json({ error: message }, 404);
}

export function serverError(message) {
    return json({ error: message }, 500);
}

export async function readJson(req) {
    try {
        return await req.json();
    } catch {
        return {};
    }
}

export function methodNotAllowed() {
    return json({ error: 'Método no permitido.' }, 405);
}

export function isPgUniqueViolation(e, constraint) {
    return e && e.code === '23505' && (!constraint || (e.constraint || '').includes(constraint));
}
