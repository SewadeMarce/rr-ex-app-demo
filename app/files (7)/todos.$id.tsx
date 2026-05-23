// app/routes/todos.$id.tsx
// Route : "/todos/:id"
// Démontre : params, loader avec paramètre dynamique, action d'édition, error boundary

import { Form, Link, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/todos.$id";
import { getTodoById, updateTodo, type Priority } from "~/lib/todos";
import { redirect, data } from "react-router";

// ── META dynamique : accède aux données du loader via matches ──
export function meta({ data }: Route.MetaArgs) {
  return [
    { title: data?.todo ? `${data.todo.title} — Todo` : "Todo introuvable" },
  ];
}

// ── LOADER avec paramètre dynamique ──
// params.id correspond au segment ":id" dans le nom de fichier todos.$id.tsx
export async function loader({ params }: Route.LoaderArgs) {
  const todo = getTodoById(params.id);

  if (!todo) {
    // data() avec status permet de lever une Response avec un statut HTTP
    throw data({ message: "Tâche introuvable" }, { status: 404 });
  }

  return { todo };
}

// ── ACTION : mise à jour d'un todo ──
export async function action({ request, params }: Route.ActionArgs) {
  const formData = await request.formData();
  const title = formData.get("title") as string;
  const priority = formData.get("priority") as Priority;
  const category = formData.get("category") as string;

  if (!title?.trim()) {
    return { error: "Le titre ne peut pas être vide" };
  }

  updateTodo(params.id, { title: title.trim(), priority, category });

  return redirect("/");
}

// ── COMPOSANT ──
export default function TodoDetail() {
  const { todo } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isSaving = navigation.state === "submitting";

  const priorityOptions: { value: Priority; label: string }[] = [
    { value: "low", label: "🟢 Basse" },
    { value: "medium", label: "🟡 Moyenne" },
    { value: "high", label: "🔴 Haute" },
  ];

  return (
    <div style={{ minHeight: "100vh" }}>
      <header style={styles.header}>
        <div className="container" style={styles.headerInner}>
          <Link to="/" style={styles.back}>
            ← Retour
          </Link>
          <h1 style={styles.title}>Modifier la tâche</h1>
        </div>
      </header>

      <div className="container">
        <div style={styles.card}>
          {/* Infos de la tâche */}
          <div style={styles.meta}>
            <span style={styles.metaBadge}>
              Créée le {new Date(todo.createdAt).toLocaleDateString("fr-FR", {
                day: "numeric", month: "long", year: "numeric"
              })}
            </span>
            <span
              style={{
                ...styles.metaBadge,
                background: todo.completed ? "var(--success-light)" : "var(--accent-light)",
                color: todo.completed ? "var(--success)" : "var(--accent)",
              }}
            >
              {todo.completed ? "✓ Terminée" : "⏳ En cours"}
            </span>
          </div>

          {/* Formulaire d'édition */}
          <Form method="post" style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Titre *</label>
              <input
                name="title"
                defaultValue={todo.title}
                style={styles.input}
                required
                autoFocus
              />
            </div>

            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Priorité</label>
                <select name="priority" defaultValue={todo.priority} style={styles.select}>
                  {priorityOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Catégorie</label>
                <input
                  name="category"
                  defaultValue={todo.category}
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.actions}>
              <Link to="/" style={styles.cancelBtn}>
                Annuler
              </Link>
              <button type="submit" style={styles.saveBtn} disabled={isSaving}>
                {isSaving ? "Sauvegarde..." : "Sauvegarder"}
              </button>
            </div>
          </Form>
        </div>

        {/* Note technique */}
        <div style={styles.techNote}>
          <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>
            <strong>Route dynamique :</strong> Ce fichier s'appelle{" "}
            <code>todos.$id.tsx</code>. Le <code>$</code> crée un paramètre URL
            accessible via <code>params.id</code> dans le loader et l'action.
            Le loader lance une Response 404 si le todo n'existe pas, ce qui
            active l'<code>ErrorBoundary</code>.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── ERROR BOUNDARY : gère les erreurs de loader/action ──
// Affiché si le loader lève une erreur (ex: 404)
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return (
    <div style={{ minHeight: "100vh" }}>
      <header style={styles.header}>
        <div className="container">
          <Link to="/" style={styles.back}>← Retour</Link>
        </div>
      </header>
      <div className="container" style={{ textAlign: "center", paddingTop: 80 }}>
        <p style={{ fontSize: 64 }}>404</p>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 28, margin: "16px 0 8px" }}>
          Tâche introuvable
        </h2>
        <p style={{ color: "var(--ink-muted)", marginBottom: 32 }}>
          Cette tâche n'existe pas ou a été supprimée.
        </p>
        <Link
          to="/"
          style={{
            background: "var(--accent)",
            color: "white",
            padding: "12px 28px",
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          Retour à la liste
        </Link>
      </div>
    </div>
  );
}

// ── Styles ──
const styles: Record<string, React.CSSProperties> = {
  header: {
    background: "var(--surface)",
    borderBottom: "1px solid var(--border)",
    padding: "20px 0",
    marginBottom: 32,
    boxShadow: "var(--shadow)",
  },
  headerInner: {
    display: "flex",
    alignItems: "center",
    gap: 20,
  },
  back: {
    color: "var(--accent)",
    fontWeight: 500,
    fontSize: 15,
  },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: 24,
    fontWeight: 700,
  },
  card: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: 32,
    boxShadow: "var(--shadow)",
    marginBottom: 16,
  },
  meta: {
    display: "flex",
    gap: 8,
    marginBottom: 24,
  },
  metaBadge: {
    padding: "4px 10px",
    borderRadius: 6,
    fontSize: 12,
    background: "var(--bg)",
    color: "var(--ink-muted)",
    fontWeight: 500,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    flex: 1,
  },
  row: {
    display: "flex",
    gap: 16,
    flexWrap: "wrap",
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "var(--ink-muted)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    padding: "10px 14px",
    border: "1.5px solid var(--border)",
    borderRadius: 8,
    fontSize: 15,
    background: "var(--bg)",
    color: "var(--ink)",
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
  actions: {
    display: "flex",
    gap: 12,
    justifyContent: "flex-end",
    marginTop: 8,
  },
  cancelBtn: {
    padding: "10px 20px",
    border: "1.5px solid var(--border)",
    borderRadius: 8,
    fontSize: 15,
    color: "var(--ink-muted)",
    background: "var(--bg)",
  },
  saveBtn: {
    padding: "10px 28px",
    background: "var(--accent)",
    color: "white",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
  },
  techNote: {
    background: "var(--surface)",
    border: "1px dashed var(--border)",
    borderRadius: "var(--radius)",
    padding: 16,
  },
};
