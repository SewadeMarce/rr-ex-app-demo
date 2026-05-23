/**
 * app/routes/todos.tsx
 *
 * Route principale TodoList — React Router v7 Mode Framework
 *
 * Démontre :
 * - loader()  : chargement des données côté serveur avec recherche + pagination
 * - action()  : gestion des mutations (ajout, suppression, toggle)
 * - useLoaderData / useActionData / useNavigation / useSearchParams
 * - Form (avec method="post") pour les mutations progressively enhanced
 * - Navigation optimiste via useOptimistic
 */

import {
  data,
  Form,
  useLoaderData,
  useNavigation,
  useSearchParams,
  redirect,
  type LoaderFunctionArgs,
  type ActionFunctionArgs,
  type MetaFunction,
} from "react-router";

// ─────────────────────────────────────────────
// Fausse base de données en mémoire (côté serveur)
// En production, remplacez par Prisma, SQLite, etc.
// ─────────────────────────────────────────────

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

// Simulation d'un store serveur partagé
declare global {
  var __todos: Todo[] | undefined;
}

function getTodosDB(): Todo[] {
  if (!global.__todos) {
    global.__todos = [
      { id: "1", text: "Apprendre React Router v7 Framework Mode", completed: false, createdAt: new Date().toISOString() },
      { id: "2", text: "Comprendre les loaders et actions", completed: true, createdAt: new Date().toISOString() },
      { id: "3", text: "Mettre en place la pagination", completed: false, createdAt: new Date().toISOString() },
      { id: "4", text: "Ajouter la recherche côté serveur", completed: false, createdAt: new Date().toISOString() },
      { id: "5", text: "Déployer sur Remix/Cloudflare", completed: false, createdAt: new Date().toISOString() },
      { id: "6", text: "Écrire des tests avec Vitest", completed: true, createdAt: new Date().toISOString() },
      { id: "7", text: "Configurer Tailwind CSS", completed: true, createdAt: new Date().toISOString() },
      { id: "8", text: "Mettre en place l'authentification", completed: false, createdAt: new Date().toISOString() },
    ];
  }
  return global.__todos;
}

const PAGE_SIZE = 4;

// ─────────────────────────────────────────────
// Meta
// ─────────────────────────────────────────────

export const meta: MetaFunction = () => [
  { title: "TodoList — React Router v7" },
  { name: "description", content: "Exemple de todolist avec RR v7 Framework Mode" },
];

// ─────────────────────────────────────────────
// LOADER — exécuté côté serveur avant le rendu
// ─────────────────────────────────────────────

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const filter = (url.searchParams.get("filter") ?? "all") as "all" | "active" | "completed";

  const todos = getTodosDB();

  // 1. Filtrage par statut
  let filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  // 2. Recherche (insensible à la casse)
  if (q) {
    const lower = q.toLowerCase();
    filtered = filtered.filter((t) => t.text.toLowerCase().includes(lower));
  }

  // 3. Pagination
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return data({ items, total, page: safePage, totalPages, q, filter });
}

// ─────────────────────────────────────────────
// ACTION — exécuté côté serveur à chaque POST/PUT/DELETE
// ─────────────────────────────────────────────

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  const todos = getTodosDB();

  switch (intent) {
    case "create": {
      const text = (formData.get("text") as string)?.trim();
      if (!text) return data({ error: "Le texte ne peut pas être vide." }, { status: 400 });
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      todos.unshift(newTodo);
      return redirect("/?page=1");
    }

    case "toggle": {
      const id = formData.get("id") as string;
      const todo = todos.find((t) => t.id === id);
      if (todo) todo.completed = !todo.completed;
      return data({ ok: true });
    }

    case "delete": {
      const id = formData.get("id") as string;
      const idx = todos.findIndex((t) => t.id === id);
      if (idx !== -1) todos.splice(idx, 1);
      return data({ ok: true });
    }

    case "clearCompleted": {
      global.__todos = todos.filter((t) => !t.completed);
      return redirect("/");
    }

    default:
      return data({ error: "Action inconnue" }, { status: 400 });
  }
}

// ─────────────────────────────────────────────
// COMPOSANT
// ─────────────────────────────────────────────

export default function TodosRoute() {
  const { items, total, page, totalPages, q, filter } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();

  const isSubmitting = navigation.state === "submitting";
  const isSearching = navigation.state === "loading" && navigation.location?.search !== undefined;

  // Helper pour construire les liens de pagination en gardant q & filter
  function pageLink(p: number) {
    const sp = new URLSearchParams(searchParams);
    sp.set("page", String(p));
    return `/?${sp.toString()}`;
  }

  function filterLink(f: string) {
    const sp = new URLSearchParams(searchParams);
    sp.set("filter", f);
    sp.delete("page");
    return `/?${sp.toString()}`;
  }

  return (
    <main className="container">
      <header className="app-header">
        <h1>Mes Tâches</h1>
        <p className="subtitle">
          {total} tâche{total !== 1 ? "s" : ""} trouvée{total !== 1 ? "s" : ""}
        </p>
      </header>

      {/* ── Formulaire d'ajout ── */}
      <Form method="post" className="add-form">
        <input type="hidden" name="intent" value="create" />
        <input
          type="text"
          name="text"
          placeholder="Ajouter une nouvelle tâche…"
          className="add-input"
          required
          disabled={isSubmitting}
        />
        <button type="submit" className="btn-add" disabled={isSubmitting}>
          {isSubmitting ? "…" : "+"}
        </button>
      </Form>

      {/* ── Barre de recherche (GET form → met à jour l'URL) ── */}
      <Form method="get" className="search-form" role="search">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher…"
          className={`search-input ${isSearching ? "searching" : ""}`}
          aria-label="Rechercher des tâches"
        />
        {/* Conserver le filtre actif pendant la recherche */}
        <input type="hidden" name="filter" value={filter} />
        <button type="submit" className="btn-search">🔍</button>
        {q && (
          <a href={filterLink(filter)} className="btn-clear-search" aria-label="Effacer la recherche">
            ✕
          </a>
        )}
      </Form>

      {/* ── Filtres ── */}
      <nav className="filters" aria-label="Filtrer les tâches">
        {(["all", "active", "completed"] as const).map((f) => (
          <a
            key={f}
            href={filterLink(f)}
            className={`filter-btn ${filter === f ? "active" : ""}`}
          >
            {f === "all" ? "Toutes" : f === "active" ? "Actives" : "Complétées"}
          </a>
        ))}
      </nav>

      {/* ── Liste des todos ── */}
      {items.length === 0 ? (
        <div className="empty-state">
          {q ? `Aucun résultat pour « ${q} »` : "Aucune tâche à afficher."}
        </div>
      ) : (
        <ul className="todo-list">
          {items.map((todo) => (
            <li key={todo.id} className={`todo-item ${todo.completed ? "completed" : ""}`}>
              {/* Toggle */}
              <Form method="post" className="inline-form">
                <input type="hidden" name="intent" value="toggle" />
                <input type="hidden" name="id" value={todo.id} />
                <button
                  type="submit"
                  className={`checkbox ${todo.completed ? "checked" : ""}`}
                  aria-label={todo.completed ? "Marquer comme active" : "Marquer comme complétée"}
                >
                  {todo.completed ? "✓" : ""}
                </button>
              </Form>

              <span className="todo-text">{todo.text}</span>

              {/* Suppression */}
              <Form method="post" className="inline-form">
                <input type="hidden" name="intent" value="delete" />
                <input type="hidden" name="id" value={todo.id} />
                <button
                  type="submit"
                  className="btn-delete"
                  aria-label="Supprimer la tâche"
                >
                  🗑
                </button>
              </Form>
            </li>
          ))}
        </ul>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <a
            href={pageLink(page - 1)}
            className={`page-btn ${page <= 1 ? "disabled" : ""}`}
            aria-disabled={page <= 1}
          >
            ‹
          </a>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={pageLink(p)}
              className={`page-btn ${p === page ? "active" : ""}`}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </a>
          ))}

          <a
            href={pageLink(page + 1)}
            className={`page-btn ${page >= totalPages ? "disabled" : ""}`}
            aria-disabled={page >= totalPages}
          >
            ›
          </a>
        </nav>
      )}

      {/* ── Actions globales ── */}
      <footer className="app-footer">
        <Form method="post">
          <input type="hidden" name="intent" value="clearCompleted" />
          <button type="submit" className="btn-clear">
            Supprimer les tâches complétées
          </button>
        </Form>
      </footer>
    </main>
  );
}
