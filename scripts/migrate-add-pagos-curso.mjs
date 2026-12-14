#!/usr/bin/env node

import pg from 'pg';

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    console.error('DATABASE_URL is required to run this migration.');
    process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

async function migrate() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const { rows: tables } = await client.query(
            `SELECT to_regclass(format('%I.%I', current_schema(), 'pagos')) AS pagos,
                    to_regclass(format('%I.%I', current_schema(), 'cursos')) AS cursos`
        );
        if (!tables[0].pagos || !tables[0].cursos) {
            throw new Error('Expected pagos and cursos tables in the current schema.');
        }

        const { rows: columns } = await client.query(
            `SELECT 1
             FROM information_schema.columns
             WHERE table_schema = current_schema()
               AND table_name = 'pagos'
               AND column_name = 'id_curso'`
        );
        if (columns.length === 0) {
            await client.query('ALTER TABLE pagos ADD COLUMN id_curso INTEGER');
        }

        const { rows: foreignKeys } = await client.query(
            `SELECT 1
             FROM information_schema.table_constraints fk
             JOIN information_schema.key_column_usage src
               ON src.constraint_catalog = fk.constraint_catalog
              AND src.constraint_schema = fk.constraint_schema
              AND src.constraint_name = fk.constraint_name
              AND src.table_name = fk.table_name
             JOIN information_schema.constraint_column_usage ref
               ON ref.constraint_catalog = fk.constraint_catalog
              AND ref.constraint_schema = fk.constraint_schema
              AND ref.constraint_name = fk.constraint_name
             WHERE fk.table_schema = current_schema()
               AND fk.table_name = 'pagos'
               AND fk.constraint_type = 'FOREIGN KEY'
               AND src.column_name = 'id_curso'
               AND ref.table_schema = current_schema()
               AND ref.table_name = 'cursos'
               AND ref.column_name = 'id_curso'`
        );
        if (foreignKeys.length === 0) {
            await client.query(
                `ALTER TABLE pagos ADD CONSTRAINT fk_pagos_curso
                 FOREIGN KEY (id_curso) REFERENCES cursos(id_curso) ON DELETE SET NULL`
            );
        }

        await client.query('COMMIT');
        console.log('Migration completed: pagos.id_curso and its course foreign key are ready.');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

migrate()
    .catch((error) => {
        console.error('Migration failed:', error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
