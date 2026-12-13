import { query } from '../lib/db.js';
import { requireAuth } from '../lib/auth.js';
import { ok, created, badRequest, unauthorized, notFound, readJson, methodNotAllowed } from '../lib/http.js';
import * as XLSX from 'xlsx';

const FIELDS = ['nombre','nro_curso','anio','descripcion','id_profesor_asignado','capacidad','aula','dias_horarios','planificacion_pdf_url'];

function vals(data) {
    return [
        data.nombre,
        data.nro_curso ?? null,
        data.anio ?? null,
        data.descripcion ?? null,
        data.id_profesor_asignado ?? null,
        data.capacidad ?? 30,
        data.aula ?? null,
        data.dias_horarios ?? null,
        data.planificacion_pdf_url ?? null,
    ];
}

export default async (req) => {
    if (!requireAuth(req)) return unauthorized();
    const url = new URL(req.url);

    if (req.method === 'GET') {
        if (url.pathname.endsWith('/export')) {
            const idCursoParam = url.searchParams.get('id_curso');
            const idCurso = Number(idCursoParam);
            if (!idCursoParam || !Number.isInteger(idCurso)) {
                return badRequest('Falta un id_curso válido.');
            }

            const { rows: courseRows } = await query(`
                SELECT c.*, p.nombre AS profesor_nombre, p.apellido AS profesor_apellido
                FROM cursos c LEFT JOIN profesores p ON c.id_profesor_asignado = p.id_profesor
                WHERE c.id_curso = $1`, [idCurso]);
            const course = courseRows[0];
            if (!course) return notFound('Curso no encontrado.');

            const { rows: enrollmentRows } = await query(`
                SELECT i.id_inscripcion, i.fecha_inscripcion, i.estado AS estado_inscripcion,
                       i.observaciones AS observaciones_inscripcion,
                       a.id_alumno, a.nombre, a.apellido, a.dni, a.cuil, a.sexo,
                       a.correo_electronico, a.telefono, a.domicilio, a.localidad,
                       a.fecha_nacimiento, a.lugar_nacimiento, a.nacionalidad, a.nivel_estudios
                FROM inscripciones i
                JOIN alumnos a ON i.id_alumno = a.id_alumno
                WHERE i.id_curso = $1
                ORDER BY a.apellido, a.nombre`, [idCurso]);

            const { rows: attendanceRows } = await query(`
                SELECT ast.fecha, a.apellido, a.nombre, a.dni, ast.estado, ast.observaciones
                FROM asistencias ast
                JOIN alumnos a ON a.id_alumno = ast.id_alumno
                WHERE ast.id_curso = $1
                ORDER BY ast.fecha DESC, a.apellido, a.nombre`, [idCurso]);

            const alumnosSheet = XLSX.utils.json_to_sheet(enrollmentRows.map(r => ({
                'ID Inscripción': r.id_inscripcion,
                'Apellido': r.apellido,
                'Nombre': r.nombre,
                'DNI': r.dni,
                'CUIL': r.cuil || '',
                'Sexo': r.sexo || '',
                'Email': r.correo_electronico,
                'Teléfono': r.telefono || '',
                'Domicilio': r.domicilio || '',
                'Localidad': r.localidad || '',
                'Fecha Nacimiento': r.fecha_nacimiento || '',
                'Lugar Nacimiento': r.lugar_nacimiento || '',
                'Nacionalidad': r.nacionalidad || '',
                'Nivel Estudios': r.nivel_estudios || '',
                'Fecha Inscripción': r.fecha_inscripcion,
                'Estado Inscripción': r.estado_inscripcion,
                'Observaciones Inscripción': r.observaciones_inscripcion || '',
            })), {
                header: ['ID Inscripción','Apellido','Nombre','DNI','CUIL','Sexo','Email','Teléfono','Domicilio','Localidad','Fecha Nacimiento','Lugar Nacimiento','Nacionalidad','Nivel Estudios','Fecha Inscripción','Estado Inscripción','Observaciones Inscripción'],
            });

            const cursoSheet = XLSX.utils.json_to_sheet([{
                'N° Curso': course.nro_curso || '',
                'Nombre': course.nombre,
                'Año': course.anio || '',
                'Descripción': course.descripcion || '',
                'Profesor': course.profesor_nombre ? `${course.profesor_nombre} ${course.profesor_apellido}` : 'No asignado',
                'Capacidad': course.capacidad ?? '',
                'Aula': course.aula || '',
                'Días y Horarios': course.dias_horarios || '',
                'Planificación PDF': course.planificacion_pdf_url || '',
                'Fecha Creación': course.fecha_creacion || '',
            }]);

            const asistenciaSheet = XLSX.utils.json_to_sheet(attendanceRows.map(r => ({
                'Fecha': r.fecha,
                'Apellido': r.apellido,
                'Nombre': r.nombre,
                'DNI': r.dni,
                'Estado': r.estado,
                'Observaciones': r.observaciones || '',
            })), {
                header: ['Fecha','Apellido','Nombre','DNI','Estado','Observaciones'],
            });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, alumnosSheet, 'Alumnos');
            XLSX.utils.book_append_sheet(workbook, cursoSheet, 'Datos del Curso');
            XLSX.utils.book_append_sheet(workbook, asistenciaSheet, 'Asistencia');

            const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
            const safeName = course.nombre
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/gi, '-')
                .replace(/^-|-$/g, '')
                .toLowerCase() || `curso-${idCurso}`;

            return new Response(buffer, {
                headers: {
                    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'Content-Disposition': `attachment; filename="curso-${safeName}.xlsx"`,
                },
            });
        }

        const { rows } = await query(`
            SELECT c.*, p.nombre AS profesor_nombre, p.apellido AS profesor_apellido,
                   COALESCE(cnt.cantidad_alumnos, 0) AS cantidad_alumnos
            FROM cursos c
            LEFT JOIN profesores p ON c.id_profesor_asignado = p.id_profesor
            LEFT JOIN (
                SELECT id_curso, COUNT(*) AS cantidad_alumnos
                FROM inscripciones
                WHERE estado IN ('activa', 'completada')
                GROUP BY id_curso
            ) cnt ON c.id_curso = cnt.id_curso
            ORDER BY c.nombre ASC`);
        return ok(rows);
    }

    if (req.method === 'POST') {
        const data = await readJson(req);
        if (!data.nombre) return badRequest('Datos incompletos. Se requiere nombre.');
        try {
            const { rows } = await query(
                `INSERT INTO cursos (${FIELDS.join(',')}) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id_curso`,
                vals(data)
            );
            return created({ message: 'Curso creado correctamente.', id: rows[0].id_curso });
        } catch (e) {
            return badRequest(`Error al crear curso. Detalle: ${e.message}`);
        }
    }

    if (req.method === 'PUT') {
        const data = await readJson(req);
        if (!data.id_curso || !data.nombre) return badRequest('Datos incompletos.');
        try {
            await query(
                `UPDATE cursos SET nombre=$1, nro_curso=$2, anio=$3, descripcion=$4,
                    id_profesor_asignado=$5, capacidad=$6, aula=$7, dias_horarios=$8, planificacion_pdf_url=$9
                 WHERE id_curso=$10`,
                [...vals(data), data.id_curso]
            );
            return ok({ message: 'Curso actualizado.' });
        } catch (e) {
            return badRequest(`Error al actualizar. Detalle: ${e.message}`);
        }
    }

    if (req.method === 'DELETE') {
        const data = await readJson(req);
        const url = new URL(req.url);
        const id = data.id_curso ?? url.searchParams.get('id');
        if (!id) return badRequest('ID de curso no proporcionado.');
        await query('DELETE FROM cursos WHERE id_curso=$1', [id]);
        return ok({ message: 'Curso eliminado.' });
    }

    return methodNotAllowed();
};

