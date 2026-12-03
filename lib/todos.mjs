// Shared todo API logic, used by the Netlify function, the Vercel functions
// and server.mjs. Works with any PostgreSQL database. The connection string
// comes from DATABASE_URL, POSTGRES_URL (Vercel database integrations) or
// NETLIFY_DB_URL (set automatically by Netlify Database).
import pg from "pg";

let pool;
let ready;

function getPool() {
  let connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NETLIFY_DB_URL;
  if (!connectionString) {
    throw new Error("No database configured. Set DATABASE_URL (or use Netlify Database, which sets NETLIFY_DB_URL).");
  }
  // "sslmode=require" changes meaning in the next major version of pg (it will
  // stop checking the server's certificate). Ask for the strict mode explicitly.
  connectionString = connectionString.replace(/([?&])sslmode=require\b/, "$1sslmode=verify-full");
  if (!pool) pool = new pg.Pool({ connectionString, max: 3 });
  return pool;
}

// Create the table on first use, so there is no separate migration step.
async function ensureTable() {
  if (!ready) {
    ready = getPool().query(`
      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
        done BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`).catch((err) => { ready = null; throw err; });
  }
  return ready;
}

const json = (data, status = 200) => Response.json(data, { status });

async function readBody(req) {
  try { return await req.json(); } catch { return {}; }
}

// Handle /api/todos and /api/todos/:id. `id` is a string or undefined.
export async function handleTodos(req, id) {
  try {
    await ensureTable();
    const db = getPool();

    if (!id) {
      if (req.method === "GET") {
        const { rows } = await db.query("SELECT id, title, done, created_at FROM todos ORDER BY created_at DESC, id DESC");
        return json(rows);
      }
      if (req.method === "POST") {
        const { title } = await readBody(req);
        const clean = typeof title === "string" ? title.trim() : "";
        if (!clean || clean.length > 200) return json({ error: "Title must be 1 to 200 characters." }, 400);
        const { rows } = await db.query("INSERT INTO todos (title) VALUES ($1) RETURNING id, title, done, created_at", [clean]);
        return json(rows[0], 201);
      }
      return json({ error: "Method not allowed" }, 405);
    }

    const todoId = Number.parseInt(id, 10);
    if (!Number.isInteger(todoId) || todoId < 1) return json({ error: "Invalid id" }, 400);

    if (req.method === "PATCH") {
      const { done, title } = await readBody(req);
      const { rows } = await db.query(
        `UPDATE todos SET
           done = COALESCE($2, done),
           title = COALESCE(NULLIF(trim($3), ''), title)
         WHERE id = $1 RETURNING id, title, done, created_at`,
        [todoId, typeof done === "boolean" ? done : null, typeof title === "string" ? title.slice(0, 200) : null]
      );
      return rows.length ? json(rows[0]) : json({ error: "Not found" }, 404);
    }
    if (req.method === "DELETE") {
      const { rowCount } = await db.query("DELETE FROM todos WHERE id = $1", [todoId]);
      return rowCount ? new Response(null, { status: 204 }) : json({ error: "Not found" }, 404);
    }
    return json({ error: "Method not allowed" }, 405);
  } catch (err) {
    console.error(err);
    return json({ error: err.message || "Something went wrong" }, 500);
  }
}
