import { putFile, fileExtension } from '../lib/blobs.js';
import { requireAuth } from '../lib/auth.js';
import { ok, badRequest, unauthorized, methodNotAllowed } from '../lib/http.js';

export default async (req) => {
    if (req.method !== 'POST') return methodNotAllowed();
    if (!requireAuth(req)) return unauthorized();

    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string' || file.size === 0) {
        return badRequest('No se ha subido ningún archivo.');
    }
    if (fileExtension(file.name) !== 'pdf') {
        return badRequest('Solo se permiten archivos PDF.');
    }
    if (file.size > 20 * 1024 * 1024) {
        return badRequest('El archivo supera el tamaño máximo de 20 MB.');
    }

    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    const rand = Math.random().toString(16).slice(2, 10);
    const safe = (file.name || 'planificacion.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `cursos/planificacion_${stamp}_${rand}_${safe}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await putFile(key, buffer);

    return ok({ message: 'Archivo subido correctamente.', url });
};

