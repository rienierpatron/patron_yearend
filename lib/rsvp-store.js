const { Pool } = require("pg");

let pool;
let schemaReady;
let yearendSchemaReady;

function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be configured for RSVP storage");
  }
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 1,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000
    });
  }
  return pool;
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = getPool().query(`
      CREATE TABLE IF NOT EXISTS rsvp_names (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name TEXT NOT NULL,
        normalized_name TEXT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch((error) => {
      schemaReady = undefined;
      throw error;
    });
  }
  await schemaReady;
}

async function ensureYearendSchema() {
  if (!yearendSchemaReady) {
    yearendSchemaReady = Promise.all([
      "yearend_bata",
      "yearend_matanda"
    ].map((table) => getPool().query(`
      CREATE TABLE IF NOT EXISTS ${table} (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name TEXT NOT NULL,
        normalized_name TEXT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `))).catch((error) => {
      yearendSchemaReady = undefined;
      throw error;
    });
  }
  await yearendSchemaReady;
}

async function getNames() {
  await ensureSchema();
  const { rows } = await getPool().query(
    "SELECT name FROM rsvp_names ORDER BY created_at, id"
  );
  return rows.map(({ name }) => name);
}

module.exports = { getNames, getPool, ensureSchema, ensureYearendSchema };
