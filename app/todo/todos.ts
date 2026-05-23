// Simulation d'une base de données en mémoire
// En production, remplacez par une vraie DB (SQLite, Prisma, etc.)

export type Priority = "low" | "medium" | "high";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  category: string;
  createdAt: string;
}

// Store global (persiste pendant la durée de vie du serveur)
let todos: Todo[] = [
  {
    id: "1",
    title: "Découvrir React Router v7 mode framework",
    completed: false,
    priority: "high",
    category: "Apprentissage",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Comprendre les loaders et actions",
    completed: false,
    priority: "high",
    category: "Apprentissage",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Lire la documentation React Router",
    completed: true,
    priority: "medium",
    category: "Apprentissage",
    createdAt: new Date().toISOString(),
  },
];

// ---- API simulée ----

export function getTodos(): Todo[] {
  return todos;
}

export function getTodoById(id: string): Todo | undefined {
  return todos.find((t) => t.id === id);
}

export function createTodo(
  data: Omit<Todo, "id" | "createdAt" | "completed">
): Todo {
  const newTodo: Todo = {
    ...data,
    id: crypto.randomUUID(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.unshift(newTodo);
  return newTodo;
}

export function updateTodo(id: string, data: Partial<Todo>): Todo | null {
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return null;
  todos[index] = { ...todos[index], ...data };
  return todos[index];
}

export function deleteTodo(id: string): boolean {
  const before = todos.length;
  todos = todos.filter((t) => t.id !== id);
  return todos.length < before;
}

export function toggleTodo(id: string): Todo | null {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return null;
  todo.completed = !todo.completed;
  return todo;
}
