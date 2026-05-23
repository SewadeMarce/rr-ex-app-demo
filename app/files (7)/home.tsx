// app/routes/home.tsx
// Route : "/"
// Démontre : loader (lecture), action (écriture), useLoaderData, useFetcher

import {
  Form,
  Link,
  useLoaderData,
  useNavigation,
  useFetcher,
  redirect,
} from "react-router";
import type { Route } from "./+types/home";
import {
  getTodos,
  createTodo,
  toggleTodo,
  deleteTodo,
  type Todo,
  type Priority,
} from "~/lib/todos";

// ══════════════════════════════════════════
// META — balises <title> et <meta> de la page
// ══════════════════════════════════════════
export function meta({}: Route.MetaArgs) {
  return [
    { title: "Todo List — React Router v7" },
    { name: "description", content: "Application de gestion de tâches avec React Router v7 mode framework" },
  ];
}

// ══════════════════════════════════════════
// LOADER — s'exécute côté SERVEUR avant le rendu
// Équivalent du getServerSideProps de Next.js
// ══════════════════════════════════════════
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const filter = url.searchParams.get("filter") ?? "all";
  const category = url.searchParams.get("category") ?? "all";

  let todos = getTodos();

  // Filtrage par statut
  if (filter === "active") todos = todos.filter((t) => !t.completed);
  if (filter === "completed") todos = todos.filter((t) => t.completed);

  // Filtrage par catégorie
  if (category !== "all") todos = todos.filter((t) => t.category === category);

  // Calcul des stats
  const all = getTodos();
  const stats = {
    total: all.length,
    active: all.filter((t) => !t.completed).length,
    completed: all.filter((t) => t.completed).length,
    categories: [...new Set(all.map((t) => t.category))],
  };

  // Les données retournées sont disponibles dans useLoaderData()
  return { todos, filter, category, stats };
}

// ══════════════════════════════════════════
// ACTION — s'exécute côté SERVEUR lors d'un POST/PUT/DELETE
// Reçoit le FormData du formulaire HTML natif
// ══════════════════════════════════════════
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent") as string;

  switch (intent) {
    case "create": {
      const title = formData.get("title") as string;
      const priority = formData.get("priority") as Priority;
      const category = formData.get("category") as string;

      if (!title?.trim()) {
        // Retourner une erreur sans rediriger
        return { error: "Le titre est obligatoire", intent };
      }

      createTodo({ title: title.trim(), priority, category: category || "Général" });

      // redirect() effectue une redirection HTTP (POST → Redirect → GET pattern)
      return redirect("/");
    }

    case "toggle": {
      const id = formData.get("id") as string;
      toggleTodo(id);
      // Pas de redirect : retourne les nouvelles données (optimistic UI possible)
      return { success: true, intent };
    }

    case "delete": {
      const id = formData.get("id") as string;
      deleteTodo(id);
      return redirect("/");
    }

    default:
      return { error: "Action inconnue" };
  }
}

// ══════════════════════════════════════════
// COMPOSANT — rendu côté serveur ET client
// ══════════════════════════════════════════
export default function Home() {
  // useLoaderData() retourne ce que le loader a renvoyé
  const { todos, filter, category, stats } = useLoaderData<typeof loader>();

  // useNavigation() indique l'état de navigation (idle | loading | submitting)
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const priorityLabels: Record<Priority, string> = {
    low: "Basse",
    medium: "Moyenne",
    high: "Haute",
  };

  const priorityColors: Record<Priority, string> = {
    low: "#2d6a4f",
    medium: "#c8521a",
    high: "#9b2226",
  };

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 60 }}>
      {/* ── HEADER ── */}
      <header style={styles.header}>
        <div className="container" style={styles.headerInner}>
          <div>
            <h1 style={styles.title}>Mes Tâches</h1>
            <p style={styles.subtitle}>React Router v7 · Mode Framework</p>
          </div>
          <div style={styles.statsBar}>
            <Stat label="Total" value={stats.total} color="var(--ink)" />
            <Stat label="Actives" value={stats.active} color="var(--accent)" />
            <Stat label="Terminées" value={stats.completed} color="var(--success)" />
          </div>
        </div>
      </header>

      <div className="container">
        {/* ── FORMULAIRE DE CRÉATION ── */}
        {/* Form de react-router intercepte la soumission et appelle l'action */}
        <Form method="post" style={styles.createForm}>
          <input type="hidden" name="intent" value="create" />
          <div style={styles.formGrid}>
            <input
              name="title"
              placeholder="Nouvelle tâche..."
              style={styles.input}
              required
              autoComplete="off"
            />
            <select name="priority" style={styles.select} defaultValue="medium">
              <option value="low">🟢 Basse</option>
              <option value="medium">🟡 Moyenne</option>
              <option value="high">🔴 Haute</option>
            </select>
            <input
              name="category"
              placeholder="Catégorie"
              list="categories"
              style={{ ...styles.input, flex: "0 0 160px" }}
            />
            <datalist id="categories">
              {stats.categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
            <button type="submit" style={styles.addBtn} disabled={isSubmitting}>
              {isSubmitting ? "..." : "+ Ajouter"}
            </button>
          </div>
        </Form>

        {/* ── FILTRES ── */}
        {/* Les filtres utilisent des liens avec query params — le loader les lit */}
        <nav style={styles.filters}>
          <div style={styles.filterGroup}>
            {(["all", "active", "completed"] as const).map((f) => (
              <Link
                key={f}
                to={`/?filter=${f}&category=${category}`}
                style={{
                  ...styles.filterBtn,
                  ...(filter === f ? styles.filterBtnActive : {}),
                }}
              >
                {f === "all" ? "Toutes" : f === "active" ? "Actives" : "Terminées"}
              </Link>
            ))}
          </div>
          {stats.categories.length > 0 && (
            <div style={styles.filterGroup}>
              <Link
                to={`/?filter=${filter}&category=all`}
                style={{
                  ...styles.filterBtn,
                  ...(category === "all" ? styles.filterBtnActive : {}),
                }}
              >
                Tout
              </Link>
              {stats.categories.map((cat) => (
                <Link
                  key={cat}
                  to={`/?filter=${filter}&category=${cat}`}
                  style={{
                    ...styles.filterBtn,
                    ...(category === cat ? styles.filterBtnActive : {}),
                  }}
                >
                  {cat}
                </Link>
              ))}
            </div>
          )}
        </nav>

        {/* ── LISTE DES TODOS ── */}
        <ul style={styles.list}>
          {todos.length === 0 && (
            <li style={styles.empty}>
              <span style={{ fontSize: 40 }}>✓</span>
              <p>Aucune tâche à afficher</p>
            </li>
          )}
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              priorityLabel={priorityLabels[todo.priority]}
              priorityColor={priorityColors[todo.priority]}
            />
          ))}
        </ul>

        {/* ── INFO TECHNIQUE ── */}
        <div style={styles.techNote}>
          <h3 style={{ fontFamily: "var(--font-display)", marginBottom: 8 }}>
            Comment ça marche ?
          </h3>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
            <TechInfo icon="📥" text="loader() : lit les todos côté serveur avant le rendu" />
            <TechInfo icon="📤" text="action() : traite les formulaires POST côté serveur" />
            <TechInfo icon="🔗" text="useFetcher() : mutations sans navigation (toggle)" />
            <TechInfo icon="🧭" text="useNavigation() : état de chargement global" />
            <TechInfo icon="🔎" text="Filtres via URL params, rechargés par le loader" />
          </ul>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// SOUS-COMPOSANT : TodoItem avec useFetcher
// useFetcher permet de soumettre sans changer de page
// ══════════════════════════════════════════
function TodoItem({
  todo,
  priorityLabel,
  priorityColor,
}: {
  todo: Todo;
  priorityLabel: string;
  priorityColor: string;
}) {
  // useFetcher() = version de Form/submit qui ne navigue pas
  // Parfait pour les toggles et suppressions inline
  const toggleFetcher = useFetcher();
  const deleteFetcher = useFetcher();

  // Optimistic UI : si une soumission est en cours, on anticipe l'état futur
  const isToggling = toggleFetcher.state === "submitting";
  const isDeleting = deleteFetcher.state === "submitting";

  // Optimistic completed state
  const optimisticCompleted = isToggling ? !todo.completed : todo.completed;

  return (
    <li
      style={{
        ...styles.todoItem,
        opacity: isDeleting ? 0.4 : 1,
        transform: isDeleting ? "scale(0.98)" : "scale(1)",
        transition: "all 0.2s ease",
      }}
    >
      {/* Toggle via useFetcher — pas de rechargement de page */}
      <toggleFetcher.Form method="post">
        <input type="hidden" name="intent" value="toggle" />
        <input type="hidden" name="id" value={todo.id} />
        <button
          type="submit"
          style={{
            ...styles.checkbox,
            background: optimisticCompleted ? "var(--success)" : "transparent",
            borderColor: optimisticCompleted ? "var(--success)" : "var(--border)",
          }}
          aria-label="Terminer la tâche"
        >
          {optimisticCompleted && <span style={{ color: "white", fontSize: 12 }}>✓</span>}
        </button>
      </toggleFetcher.Form>

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Lien vers la page de détail/édition */}
        <Link to={`/todos/${todo.id}`} style={styles.todoTitleLink}>
          <span
            style={{
              ...styles.todoTitle,
              textDecoration: optimisticCompleted ? "line-through" : "none",
              color: optimisticCompleted ? "var(--ink-muted)" : "var(--ink)",
            }}
          >
            {todo.title}
          </span>
        </Link>
        <div style={styles.todoBadges}>
          <span
            style={{
              ...styles.badge,
              color: priorityColor,
              background: priorityColor + "18",
            }}
          >
            {priorityLabel}
          </span>
          <span style={styles.badge}>{todo.category}</span>
        </div>
      </div>

      {/* Suppression via useFetcher */}
      <deleteFetcher.Form method="post">
        <input type="hidden" name="intent" value="delete" />
        <input type="hidden" name="id" value={todo.id} />
        <button
          type="submit"
          style={styles.deleteBtn}
          aria-label="Supprimer"
          onClick={(e) => {
            if (!confirm("Supprimer cette tâche ?")) e.preventDefault();
          }}
        >
          ✕
        </button>
      </deleteFetcher.Form>
    </li>
  );
}

// Helpers
function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 28, fontWeight: 700, color, fontFamily: "var(--font-display)" }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: "var(--ink-muted)", textTransform: "uppercase", letterSpacing: 1 }}>
        {label}
      </div>
    </div>
  );
}

function TechInfo({ icon, text }: { icon: string; text: string }) {
  return (
    <li style={{ fontSize: 13, color: "var(--ink-muted)", display: "flex", gap: 8 }}>
      <span>{icon}</span>
      <code style={{ fontFamily: "monospace" }}>{text}</code>
    </li>
  );
}

// ── Styles ──
const styles: Record<string, React.CSSProperties> = {
  header: {
    background: "var(--surface)",
    borderBottom: "1px solid var(--border)",
    padding: "32px 0 24px",
    marginBottom: 32,
    boxShadow: "var(--shadow)",
  },
  headerInner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 24,
  },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: 42,
    fontWeight: 900,
    color: "var(--ink)",
    lineHeight: 1,
  },
  subtitle: {
    fontSize: 13,
    color: "var(--ink-muted)",
    marginTop: 4,
    fontWeight: 300,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  statsBar: {
    display: "flex",
    gap: 32,
  },
  createForm: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: 20,
    marginBottom: 16,
    boxShadow: "var(--shadow)",
  },
  formGrid: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  input: {
    flex: 1,
    minWidth: 180,
    padding: "10px 14px",
    border: "1.5px solid var(--border)",
    borderRadius: 8,
    fontSize: 15,
    background: "var(--bg)",
    color: "var(--ink)",
    transition: "border-color 0.2s",
  },
  select: {
    padding: "10px 14px",
    border: "1.5px solid var(--border)",
    borderRadius: 8,
    fontSize: 15,
    background: "var(--bg)",
    color: "var(--ink)",
    cursor: "pointer",
  },
  addBtn: {
    padding: "10px 24px",
    background: "var(--accent)",
    color: "white",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    letterSpacing: 0.3,
    transition: "opacity 0.2s",
    whiteSpace: "nowrap",
  },
  filters: {
    display: "flex",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 20,
    alignItems: "center",
  },
  filterGroup: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
  },
  filterBtn: {
    padding: "6px 14px",
    border: "1.5px solid var(--border)",
    borderRadius: 20,
    fontSize: 13,
    color: "var(--ink-muted)",
    background: "var(--surface)",
    transition: "all 0.15s",
    cursor: "pointer",
  },
  filterBtnActive: {
    background: "var(--ink)",
    color: "white",
    borderColor: "var(--ink)",
  },
  list: {
    listStyle: "none",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    marginBottom: 32,
  },
  todoItem: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "14px 16px",
    boxShadow: "var(--shadow)",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: "50%",
    border: "2px solid var(--border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  todoTitleLink: {
    display: "block",
    marginBottom: 4,
  },
  todoTitle: {
    fontSize: 15,
    fontWeight: 500,
    transition: "all 0.2s",
  },
  todoBadges: {
    display: "flex",
    gap: 6,
  },
  badge: {
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 4,
    background: "var(--bg)",
    color: "var(--ink-muted)",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  deleteBtn: {
    padding: "4px 10px",
    color: "var(--ink-muted)",
    fontSize: 13,
    borderRadius: 6,
    transition: "all 0.15s",
    flexShrink: 0,
  },
  empty: {
    textAlign: "center",
    padding: "60px 0",
    color: "var(--ink-muted)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  techNote: {
    background: "var(--surface)",
    border: "1px dashed var(--border)",
    borderRadius: "var(--radius)",
    padding: 20,
    marginTop: 32,
  },
};
