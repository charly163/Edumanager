import { getFile, fileExtension } from '../lib/blobs.js';
import { requireAuth } from '../lib/auth.js';
import { unauthorized, notFound, methodNotAllowed } from '../lib/http.js';

const MIME = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
    webp: 'image/webp', pdf: 'application/pdf',
};

export default async (req) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        return methodNotAllowed();
    }
    if (!requireAuth(req)) {
        return unauthorized();
    }

    // La key es todo lo que sigue a /api/files/ (o /files/ en la URL interna de la function)
    const pathname = new URL(req.url).pathname;
    const marker = '/files/';
    const idx = pathname.indexOf(marker);
    if (idx < 0) return notFound();
    let key = decodeURIComponent(pathname.slice(idx + marker.length));
    // path traversal defense
    if (key.includes('..')) return notFound();

    const buffer = await getFile(key);
    if (!buffer) return notFound('Archivo no encontrado.');

    const ext = fileExtension(key);
    const contentType = MIME[ext] || 'application/octet-stream';

    if (req.method === 'HEAD') {
        return new Response(null, { status: 200, headers: { 'Content-Type': contentType } });
    }
    return new Response(buffer, {
        status: 200,
        headers: {
            'Content-Type': contentType,
            'Content-Disposition': `inline; filename="${key.split('/').pop()}"`,
            'Cache-Control': 'private, max-age=300',
        },
    });
};

