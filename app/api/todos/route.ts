import { createTodo, listTodos } from "@/lib/data-access/todo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Get todos
export async function GET() {
  try {
    const todos = await listTodos();

    return Response.json(todos);
  } catch (error) {
    console.error("Failed to fetch todos", error);
    return Response.json({ error: "Failed to fetch todos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { title?: string };
    const title = body.title?.trim();

    if (!title) {
      return Response.json({ error: "Title is required." }, { status: 400 });
    }

    const todo = await createTodo(title);

    return Response.json(todo, { status: 201 });
  } catch (error) {
    console.error("Failed to create todo", error);
    return Response.json({ error: "Failed to create todo." }, { status: 500 });
  }
}
