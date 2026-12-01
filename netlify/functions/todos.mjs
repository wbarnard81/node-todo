// Netlify Function serving the todo API at /api/todos and /api/todos/:id.
import { handleTodos } from "../../lib/todos.mjs";

export default async (req, context) => handleTodos(req, context.params?.id);

export const config = {
  path: ["/api/todos", "/api/todos/:id"],
};
