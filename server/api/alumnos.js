import { query, transaction } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, created, badRequest, readJson, unauthorized, methodNotAllowed } from '../lib/http.js';

const ALUMNO_COLS = `nombre, apellido, dni, cuil, sexo, correo_electronico, telefono,
    domicilio, localidad, fecha_nacimiento, lugar_nacimiento, nacionalidad, nivel_estudios`;

// Upsert por dni (equivalente al ON DUPLICATE KEY UPDATE de MySQL).
// Devuelve el id_alumno resultante.
async function upsertAlumno(client, s) {
    const { rows } = await client.query(
        `INSERT INTO alumnos (${ALUMNO_COLS})
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (dni) DO UPDATE SET
            nombre = EXCLUDED.nombre,
            apellido = EXCLUDED.apellido,
            cuil = EXCLUDED.cuil,
            sexo = EXCLUDED.sexo,
            correo_electronico = EXCLUDED.correo_electronico,
            telefono = EXCLUDED.telefono,
            domicilio = EXCLUDED.domicilio,
            localidad = EXCLUDED.localidad,
            fecha_nacimiento = EXCLUDED.fecha_nacimiento,
            lugar_nacimiento = EXCLUDED.lugar_nacimiento,
            nacionalidad = EXCLUDED.nacionalidad,
            nivel_estudios = EXCLUDED.nivel_estudios
         RETURNING id_alumno`,
        [
            s.nombre, s.apellido, s.dni, s.cuil ?? null, s.sexo ?? null,
            s.correo_electronico, s.telefono ?? null, s.domicilio ?? null,
            s.localidad ?? null, s.fecha_nacimiento ?? null,
            s.lugar_nacimiento ?? null, s.nacionalidad ?? null, s.nivel_estudios ?? null,
        ]
    );
    return rows[0].id_alumno;
}

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();

    if (req.method === 'GET') {
        const { rows } = await query('SELECT * FROM alumnos ORDER BY nombre ASC');
        return ok(rows);
    }

    if (req.method === 'POST') {
        const raw = await readJson(req);
        const isArray = Array.isArray(raw);
        const students = isArray ? raw : (Array.isArray(raw.students) ? raw.students : []);
        const id_curso = !isArray && raw.id_curso ? parseInt(raw.id_curso, 10) : null;

        if (students.length > 0) {
            // Importación masiva (desde Excel, parseado en el cliente)
            let count = 0;
            const errors = [];
            for (const item of students) {
                try {
                    await transaction(async (client) => {
                        const idAlumno = await upsertAlumno(client, item);
                        if (id_curso) {
                            await client.query(
                                `INSERT INTO inscripciones (id_alumno, id_curso, fecha_inscripcion, estado)
                                 VALUES ($1, $2, CURRENT_DATE, 'activa')
                                 ON CONFLICT (id_alumno, id_curso) DO NOTHING`,
                                [idAlumno, id_curso]
                            );
                        }
                    });
                    count++;
                } catch (e) {
                    errors.push(`Error con alumno ${item.dni ?? 'S/D'}: ${e.message}`);
                }
            }
            return ok({
                message: `${count} alumnos procesados correctamente` + (id_curso ? ' e inscriptos en el curso.' : '.'),
                errors,
            });
        }

        if (raw.nombre && raw.apellido && raw.dni && raw.correo_electronico) {
            try {
                const { rows } = await query(
                    `INSERT INTO alumnos (${ALUMNO_COLS})
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id_alumno`,
                    [
                        raw.nombre, raw.apellido, raw.dni, raw.cuil ?? null, raw.sexo ?? null,
                        raw.correo_electronico, raw.telefono ?? null, raw.domicilio ?? null,
                        raw.localidad ?? null, raw.fecha_nacimiento ?? null,
                        raw.lugar_nacimiento ?? null, raw.nacionalidad ?? null, raw.nivel_estudios ?? null,
                    ]
                );
                return created({ message: 'Alumno creado correctamente.', id: rows[0].id_alumno });
            } catch (e) {
                return badRequest(`Error al crear alumno. Detalle: ${e.message}`);
            }
        }
        return badRequest('Datos incompletos.');
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_alumno || !data.nombre || !data.apellido) {
            return badRequest('Datos incompletos.');
        }
        try {
            await query(
                `UPDATE alumnos SET nombre=$1, apellido=$2, dni=$3, cuil=$4, sexo=$5,
                    correo_electronico=$6, telefono=$7, domicilio=$8, localidad=$9,
                    fecha_nacimiento=$10, lugar_nacimiento=$11, nacionalidad=$12, nivel_estudios=$13
                 WHERE id_alumno=$14`,
                [
                    data.nombre, data.apellido, data.dni, data.cuil ?? null, data.sexo ?? null,
                    data.correo_electronico, data.telefono ?? null, data.domicilio ?? null,
                    data.localidad ?? null, data.fecha_nacimiento ?? null,
                    data.lugar_nacimiento ?? null, data.nacionalidad ?? null, data.nivel_estudios ?? null,
                    data.id_alumno,
                ]
            );
            return ok({ message: 'Alumno actualizado.' });
        } catch (e) {
            return badRequest(`Error al actualizar. ${e.message}`);
        }
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const url = new URL(req.url);
        const id = data.id_alumno ?? url.searchParams.get('id');
        if (!id) return badRequest('ID de alumno no proporcionado.');
        await query('DELETE FROM alumnos WHERE id_alumno = $1', [id]);
        return ok({ message: 'Alumno eliminado.' });
    }

    return methodNotAllowed();
};

