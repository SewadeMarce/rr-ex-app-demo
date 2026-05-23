# TodoList — React Router v7 Mode Framework

Application de gestion de tâches complète démontrant les concepts clés de **React Router v7 en mode Framework** (anciennement Remix).

## 🚀 Démarrage rapide

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:5173](http://localhost:5173)

## 📁 Structure du projet

```
app/
├── root.tsx              # Layout racine (HTML, meta globaux)
├── routes.ts             # Configuration des routes
├── entry.client.tsx      # Hydratation côté client
├── entry.server.tsx      # Rendu SSR côté serveur
├── lib/
│   └── todos.ts          # Logique métier (simulateur de DB)
└── routes/
    ├── home.tsx          # Route "/" — liste + création
    └── todos.$id.tsx     # Route "/todos/:id" — détail + édition

react-router.config.ts    # Config React Router (ssr: true)
vite.config.ts            # Plugin React Router pour Vite
```

## 🧩 Concepts démontrés

### 1. `loader()` — Chargement de données
```tsx
// Exécuté côté serveur AVANT le rendu
export async function loader({ request, params }: Route.LoaderArgs) {
  const todos = getTodos();
  return { todos }; // Disponible via useLoaderData()
}
```

### 2. `action()` — Mutations de données
```tsx
// Exécuté côté serveur lors d'un POST/PUT/DELETE
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  // Traiter selon l'intent, puis redirect()
}
```

### 3. `<Form>` — Formulaires sans JavaScript requis
```tsx
// Intercepte la soumission et appelle l'action
<Form method="post">
  <input name="title" />
  <button type="submit">Ajouter</button>
</Form>
```

### 4. `useFetcher()` — Mutations sans navigation
```tsx
// Pour toggle/delete sans changer de page + Optimistic UI
const fetcher = useFetcher();
const optimisticState = fetcher.state === "submitting" ? !current : current;
```

### 5. `useNavigation()` — État de chargement
```tsx
const navigation = useNavigation();
const isLoading = navigation.state !== "idle";
```

### 6. Routes dynamiques
```
todos.$id.tsx  →  /todos/:id
                  params.id disponible dans loader/action
```

### 7. `ErrorBoundary` — Gestion d'erreurs
```tsx
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <div>Page d'erreur personnalisée</div>;
}
```

### 8. `meta()` — Balises HTML dynamiques
```tsx
export function meta({ data }: Route.MetaArgs) {
  return [{ title: data.todo.title }];
}
```

## 🔄 Pattern POST → Redirect → GET

React Router v7 suit automatiquement le pattern PRG :
1. L'utilisateur soumet un formulaire (POST)
2. L'action traite les données et appelle `redirect()`
3. Le navigateur effectue un GET sur la nouvelle URL
4. Le loader récupère les données fraîches
5. Résultat : pas de double soumission sur F5 !

## 🏗️ Mode Framework vs Mode Library

| Mode Library | Mode Framework |
|---|---|
| Routing côté client uniquement | SSR + CSR |
| `BrowserRouter` | `HydratedRouter` |
| Pas de loader/action | `loader()` + `action()` |
| Données via useEffect | Données via `useLoaderData()` |
| Comparable à React + TanStack Router | Comparable à Next.js App Router |

## 📦 Pour une vraie DB

Remplacez `app/lib/todos.ts` par une vraie persistance :

```bash
# SQLite avec Prisma
npm install @prisma/client prisma
npx prisma init

# Ou Drizzle ORM
npm install drizzle-orm better-sqlite3
```
