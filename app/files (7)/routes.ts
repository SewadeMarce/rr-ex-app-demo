// app/routes.ts
// Fichier de configuration des routes en React Router v7 mode framework
// Deux approches possibles : file-system routing OU config manuelle

import { type RouteConfig, index, route } from "@react-router/dev/routes";

// Configuration DÉCLARATIVE des routes (alternative au file-system routing)
export default [
  // index() = route index ("/")
  index("routes/home.tsx"),

  // route(path, file) = route nommée
  route("todos/:id", "routes/todos.$id.tsx"),
] satisfies RouteConfig;
