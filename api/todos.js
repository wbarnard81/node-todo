// Vercel Function serving the todo API at /api/todos.
import { handleTodos } from "../lib/todos.mjs";

export default {
  fetch(request) {
    return handleTodos(request);
  },
};
