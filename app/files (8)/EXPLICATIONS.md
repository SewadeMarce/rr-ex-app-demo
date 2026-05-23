# React Router v7 — Mode Framework : Explication détaillée

## Concepts clés utilisés

### 1. Configuration du mode Framework

```ts
// react-router.config.ts
export default {
  ssr: true,  // Server-Side Rendering activé
} satisfies Config;
```

Le **mode Framework** (vs. mode Library) délègue à React Router la gestion du routage
via un fichier `routes.ts`, active le SSR et fournit les primitives `loader`/`action`.

---

### 2. Déclaration des routes (`routes.ts`)

```ts
import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/todos.tsx"),          // GET /
  route("todos/:id", "routes/..."),   // GET /todos/:id
] satisfies RouteConfig;
```

Chaque module de route peut exporter : `loader`, `action`, `default` (composant), `meta`, `headers`, `ErrorBoundary`.

---

### 3. `loader` — Données côté serveur

```ts
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const q    = url.searchParams.get("q") ?? "";
  const page = Number(url.searchParams.get("page") ?? 1);

  // Requête BDD, filtrage, pagination...
  return data({ items, total, page, totalPages, q });
}
```

**Clés :**
- S'exécute **uniquement côté serveur** (accès BDD direct, pas d'exposition d'API)
- Reçoit la `Request` Web standard → accès aux search params, headers, cookies
- Retourner `data(...)` ou un objet direct
- Redirigez avec `redirect("/")` depuis le loader si nécessaire

---

### 4. `action` — Mutations côté serveur

```ts
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  switch (intent) {
    case "create": { /* ... */ return redirect("/"); }
    case "toggle": { /* ... */ return data({ ok: true }); }
    case "delete": { /* ... */ return data({ ok: true }); }
  }
}
```

**Clés :**
- Déclenché par `<Form method="post">` ou `fetcher.submit()`
- Pattern `intent` pour distinguer plusieurs actions dans la même route
- Après une action, React Router **re-execute automatiquement le loader** → données fraîches

---

### 5. `<Form>` — Progressive Enhancement

```tsx
// Formulaire GET → met à jour l'URL (recherche)
<Form method="get">
  <input name="q" />
</Form>

// Formulaire POST → déclenche l'action
<Form method="post">
  <input type="hidden" name="intent" value="create" />
  <input name="text" />
</Form>
```

`<Form>` de React Router fonctionne **sans JavaScript** (vrai HTML form), mais avec JS il intercepte la soumission et effectue la navigation en SPA.

---

### 6. Hooks côté client

```tsx
// Données du loader (typées)
const { items, page, totalPages, q } = useLoaderData<typeof loader>();

// État de navigation (loading, submitting, idle)
const navigation = useNavigation();
const isSubmitting = navigation.state === "submitting";

// Lire/modifier les search params sans recharger la page
const [searchParams, setSearchParams] = useSearchParams();
```

---

### 7. Pagination avec les Search Params

La pagination passe entièrement par l'URL : `/?q=react&filter=active&page=2`

```ts
// Côté loader
const page = Number(url.searchParams.get("page") ?? 1);
const items = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

// Côté composant — génère des liens en préservant les autres params
function pageLink(p: number) {
  const sp = new URLSearchParams(searchParams);
  sp.set("page", String(p));
  return `/?${sp.toString()}`;
}
```

Avantage : partageable, navigable avec Retour/Avant, indexable par les moteurs.

---

### 8. Recherche côté serveur

```tsx
// Le formulaire GET met à jour l'URL → re-déclenche le loader
<Form method="get" role="search">
  <input type="search" name="q" defaultValue={q} />
  <input type="hidden" name="filter" value={filter} /> {/* préserver le filtre */}
</Form>
```

Côté loader :
```ts
if (q) {
  filtered = filtered.filter(t => t.text.toLowerCase().includes(q.toLowerCase()));
}
```

---

### 9. Flux de données complet

```
Utilisateur soumet un formulaire POST
    ↓
action() s'exécute côté serveur
    ↓
Retourne redirect("/") ou data({...})
    ↓
React Router re-execute loader()
    ↓
Composant re-render avec useLoaderData()
```

---

## Pour aller plus loin

| Fonctionnalité | Hook / API |
|---|---|
| Mutations sans navigation | `useFetcher()` |
| Navigation optimiste | `useFetcher().formData` pendant la soumission |
| Erreurs dans loader/action | `useRouteError()` + `ErrorBoundary` export |
| Données en parallèle | `Promise.all` dans le loader |
| Streaming progressif | `defer()` + `<Await>` |
| Middleware | `unstable_middleware` (RR v7.1+) |
| Cookies / Sessions | `createCookieSessionStorage()` |
