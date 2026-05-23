import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/todos.tsx"),
  route("todos/:id/delete", "routes/todos.delete.tsx"),
] satisfies RouteConfig;
