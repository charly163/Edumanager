#!/usr/bin/env node
/**
 * Crea un usuario para el panel admin en Neon/Postgres.
 *
 * Uso:
 *   $env:DATABASE_URL="postgres://..."   # PowerShell
 *   node scripts/create-user.mjs admin MiNombre admin
 *   node scripts/create-user.mjs profe JuanProfe profesor
 *
 * Argumentos: <usuario> <nombre> <rol: admin|profesor>
 * La contraseña se pide de forma interactiva (no queda en el historial).
 */
import readline from 'node:readline';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const [, , usuario, nombre, rolArg] = process.argv;
const rol = rolArg || 'profesor';

if (!usuario || !nombre || !['admin', 'profesor'].includes(rol)) {
    console.error('Uso: node scripts/create-user.mjs <usuario> <nombre> <admin|profesor>');
    process.exit(1);
}
if (!process.env.DATABASE_URL) {
    console.error('Falta DATABASE_URL. Ej: $env:DATABASE_URL="postgres://user:pass@host/db?sslmode=require"');
    process.exit(1);
}

function askPassword(twice = true) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const ask = (q) => new Promise(res => rl.question(q, res));
    return (async () => {
        const p1 = await ask('Contraseña: ');
        if (twice) {
            const p2 = await ask('Repetí la contraseña: ');
            if (p1 !== p2) { console.error('Las contraseñas no coinciden.'); process.exit(1); }
        }
        rl.close();
        return p1;
    })();
}

const password = await askPassword();
if (password.length < 6) {
    console.error('La contraseña debe tener al menos 6 caracteres.');
    process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const hash = bcrypt.hashSync(password, 10);
try {
    const { rows } = await pool.query(
        `INSERT INTO usuarios (usuario, nombre, rol, password_hash)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (usuario) DO UPDATE SET nombre=EXCLUDED.nombre, rol=EXCLUDED.rol, password_hash=EXCLUDED.password_hash
         RETURNING id_usuario, usuario, nombre, rol`,
        [usuario, nombre, rol, hash]
    );
    console.log('Usuario guardado:', rows[0]);
} finally {
    await pool.end();
}
