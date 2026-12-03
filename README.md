# node-todo

A small todo app: a plain HTML page, a Node.js API and a PostgreSQL database.

- `public/index.html`: the page (no build step).
- `lib/todos.mjs`: the API logic, shared by both ways of running the app.
- `netlify/functions/todos.mjs`: the API as a Netlify Function at `/api/todos`.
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
| DELETE | `/api/todos` | | Removes all completed todos: `{ "deleted": n }` |

## Database connection

The app reads `DATABASE_URL`, or `NETLIFY_DB_URL` when running on Netlify.

## License

MIT
