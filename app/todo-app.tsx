"use client";

import { useState } from "react";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

type TodoAppProps = {
  initialTodos: Todo[];
};

export default function TodoApp({ initialTodos }: TodoAppProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  async function createTodo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    const response = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) return;

    const todo = (await response.json()) as Todo;
    setTodos((previous) => [todo, ...previous]);
    setNewTitle("");
  }

  async function toggleTodo(todo: Todo) {
    const response = await fetch(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });

    if (!response.ok) return;

    const updated = (await response.json()) as Todo;
    setTodos((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  async function saveTodoTitle(todoId: number) {
    const title = editingTitle.trim();
    if (!title) return;

    const response = await fetch(`/api/todos/${todoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) return;

    const updated = (await response.json()) as Todo;
    setTodos((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
    setEditingId(null);
    setEditingTitle("");
  }

  async function deleteTodo(todoId: number) {
    const response = await fetch(`/api/todos/${todoId}`, {
      method: "DELETE",
    });

    if (!response.ok && response.status !== 204) return;

    setTodos((previous) => previous.filter((todo) => todo.id !== todoId));
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Todo CRUD App</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Create, update, mark complete, and delete todos.
      </p>

      <form onSubmit={createTodo} className="mt-8 flex gap-3">
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="Add a new task"
          className="h-11 flex-1 rounded-lg border border-zinc-300 px-3 outline-none focus:border-zinc-500"
        />
        <button
          type="submit"
          className="h-11 rounded-lg bg-zinc-900 px-4 font-medium text-white hover:bg-zinc-700"
        >
          Add
        </button>
      </form>

      {todos.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500">No todos yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3"
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => void toggleTodo(todo)}
                className="h-4 w-4"
              />

              {editingId === todo.id ? (
                <input
                  autoFocus
                  value={editingTitle}
                  onChange={(event) => setEditingTitle(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void saveTodoTitle(todo.id);
                    }
                    if (event.key === "Escape") {
                      setEditingId(null);
                      setEditingTitle("");
                    }
                  }}
                  className="h-9 flex-1 rounded-md border border-zinc-300 px-2 outline-none"
                />
              ) : (
                <span
                  className={`flex-1 ${
                    todo.completed
                      ? "text-zinc-400 line-through"
                      : "text-zinc-900"
                  }`}
                >
                  {todo.title}
                </span>
              )}

              {editingId === todo.id ? (
                <button
                  type="button"
                  onClick={() => void saveTodoTitle(todo.id)}
                  className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100"
                >
                  Save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(todo.id);
                    setEditingTitle(todo.title);
                  }}
                  className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100"
                >
                  Edit
                </button>
              )}

              <button
                type="button"
                onClick={() => void deleteTodo(todo.id)}
                className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
