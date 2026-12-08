#!/usr/bin/env node
/**
 * Migra los datos de MySQL local (XAMPP) a Neon Postgres.
 *
 * Requisitos:
 *   - MySQL local corriendo con la base `edumanager` (ver database.sql)
 *   - DATABASE_URL apuntando a Neon (ya con db/schema-postgres.sql aplicado)
 *
 * Uso (PowerShell):
 *   $env:DATABASE_URL="postgres://..."
 *   $env:MYSQL_URL="mysql://root@localhost:3306/edumanager"
 *   node scripts/migrate-from-mysql.mjs
 *
 * Orden de carga respetando claves foráneas.
 * NOTA: los archivos de uploads/ NO se migran a Blobs con este script;
 * las columnas *_url seguirán apuntando a rutas relativas que ya no existen.
 * Si hay archivos subidos, revisar manualmente o usar la API para resubirlos.
 */
import mysql from 'mysql2/promise';
import pg from 'pg';

const TABLES = [
    'profesores',
    'alumnos',
    'cursos',
    'inscripciones',
    'preinscripciones',
    'pagos',
    'asistencias',
    'usuarios',
];

// Columnas DATE/TIMESTAMP que hay que normalizar (mysql2 devuelve Date objects;
// pg los serializa bien, pero los DATE de MySQL llegan como Date a medianoche UTC
// y pueden correrse un día por timezone — forzamos formato YYYY-MM-DD).
const DATE_COLS = new Set([
    'fecha_nacimiento', 'fecha_inscripcion', 'fecha_pago', 'fecha', 'fecha_creacion',
]);

function toPgValue(col, val) {
    if (val === undefined) return null;
    if (val instanceof Date) {
        if (DATE_COLS.has(col) && col !== 'fecha_creacion') {
            // DATE -> YYYY-MM-DD en UTC para evitar corrimiento por timezone
            return val.toISOString().slice(0, 10);
        }
        return val;
    }
    return val;
}

async function main() {
    const mysqlUrl = process.env.MYSQL_URL || 'mysql://root@localhost:3306/edumanager';
    const pgUrl = process.env.DATABASE_URL;
    if (!pgUrl) {
        console.error('Falta DATABASE_URL (Neon).');
        process.exit(1);
    }

    const my = await mysql.createConnection(mysqlUrl);
    const pool = new pg.Pool({ connectionString: pgUrl, ssl: { rejectUnauthorized: false } });

    for (const table of TABLES) {
        const [rows] = await my.query(`SELECT * FROM ${table}`);
        if (rows.length === 0) {
            console.log(`${table}: 0 filas (skip)`);
            continue;
        }
        const cols = Object.keys(rows[0]);
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            for (const row of rows) {
                const placeholders = cols.map((_, i) => `$${i + 1}`).join(',');
                const values = cols.map(c => toPgValue(c, row[c]));
                await client.query(
                    `INSERT INTO ${table} (${cols.join(',')}) VALUES (${placeholders})
                     ON CONFLICT DO NOTHING`,
                    values
                );
            }
            await client.query('COMMIT');
            console.log(`${table}: ${rows.length} filas migradas`);
        } catch (e) {
            await client.query('ROLLBACK');
            console.error(`${table}: ERROR - ${e.message}`);
        } finally {
            client.release();
        }
    }

    await my.end();
    await pool.end();
    console.log('Migración finalizada.');
}

main().catch(e => { console.error(e); process.exit(1); });
