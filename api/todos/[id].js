// Vercel Function serving the todo API at /api/todos/:id.
import { handleTodos } from "../../lib/todos.mjs";

export default {
  fetch(request) {
    const id = new URL(request.url).pathname.split("/").filter(Boolean).pop();
    return handleTodos(request, id);
  },
};
