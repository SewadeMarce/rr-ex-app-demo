import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [index("routes/home.tsx"),
route("home", "todo/(app)/page.tsx")
] satisfies RouteConfig;
