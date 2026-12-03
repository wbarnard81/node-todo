# node-todo

A small todo app: a plain HTML page, a Node.js API and a PostgreSQL database.

- `public/index.html`: the page (no build step).
- `lib/todos.mjs`: the API logic, shared by every way of running the app.
- `netlify/functions/todos.mjs`: the API as a Netlify Function at `/api/todos`.
- `api/todos.js` and `api/todos/[id].js`: the same API as Vercel Functions.
- `server.mjs`: the same app as a plain Node server, for any host.

The `todos` table is created automatically on the first request.

## Deploy to Netlify

1. Fork or import this repository in Netlify ("Add new project" →
   "Import an existing project").
2. Leave the build settings as they are: `netlify.toml` publishes `public/`
   and there is no build command.
3. Deploy. Because `@netlify/database` is a dependency, Netlify provisions a
   Postgres database for the project and sets `NETLIFY_DB_URL`. If it doesn't,
   create one under **Data & Storage → Database**.
4. Open the site and add a todo.

## Deploy to Vercel

1. Import this repository in Vercel ("Add New" → "Project").
2. Framework preset: **Other**. Leave the build command empty; `vercel.json`
   serves `public/`, and the `api/` folder becomes the API.
3. Add a Postgres database from the Vercel Marketplace (for example Neon) and
   connect it to the project. It sets `DATABASE_URL` (or `POSTGRES_URL`).
   Pick a database region close to the function region (Project Settings →
   Functions), or every request crosses continents.
4. Redeploy so the function picks up the variable, then open the site.

## Run anywhere else

Needs Node.js 20+ and a PostgreSQL database.

```sh
npm install
DATABASE_URL=postgres://user:password@localhost:5432/todos npm start
```

Then open http://localhost:3000. Set `PORT` to change the port. `/health`
returns `ok` for health checks.

## API

| Method | Path | Body | Result |
|---|---|---|---|
| GET | `/api/todos` | | All todos, newest first |
| POST | `/api/todos` | `{ "title": "..." }` | The new todo |
| PATCH | `/api/todos/:id` | `{ "done": true }` and/or `{ "title": "..." }` | The updated todo |
| DELETE | `/api/todos/:id` | | 204 No Content |

## Database connection

The app reads `DATABASE_URL`, then `POSTGRES_URL` (Vercel integrations), then
`NETLIFY_DB_URL` (Netlify Database). A connection string with
`sslmode=require` is upgraded to `sslmode=verify-full`, which encrypts the
connection and checks the server's certificate.

## License

MIT
