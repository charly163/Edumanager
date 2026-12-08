// Router único para /api/* — Netlify Functions no expone subdirectorios
// como endpoints separados de forma confiable, así que toda la API pasa
// por esta function y se delega al handler correspondiente en server/api/.
import alumnos from '../../server/api/alumnos.js';
import asistencias from '../../server/api/asistencias.js';
import auth from '../../server/api/auth.js';
import cursos from '../../server/api/cursos.js';
import files from '../../server/api/files.js';
import inscripciones from '../../server/api/inscripciones.js';
import pagos from '../../server/api/pagos.js';
import preinscripciones from '../../server/api/preinscripciones.js';
import profesores from '../../server/api/profesores.js';
import upload from '../../server/api/upload.js';
import usuarios from '../../server/api/usuarios.js';
import { json } from '../../server/lib/http.js';

const ROUTES = {
    alumnos,
    asistencias,
    auth,
    cursos,
    files,
    inscripciones,
    pagos,
    preinscripciones,
    profesores,
    upload,
    usuarios,
};

export default async (req) => {
    const pathname = new URL(req.url).pathname;
    // /.netlify/functions/api/<recurso>[/subruta...] -> recurso = <recurso>
    const idx = pathname.indexOf('/api/');
    if (idx < 0) return json({ error: 'No encontrado.' }, 404);
    const resource = pathname.slice(idx + '/api/'.length).split('/')[0];
    const handler = ROUTES[resource];
    if (!handler) return json({ error: `Recurso desconocido: ${resource}` }, 404);
    return handler(req);
};
