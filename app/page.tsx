import { listTodos } from "@/lib/data-access/todo";
import TodoApp from "./todo-app";

export const dynamic = "force-dynamic";

export default async function Page() {
  const todos = await listTodos();

  return <TodoApp initialTodos={todos} />;
}
