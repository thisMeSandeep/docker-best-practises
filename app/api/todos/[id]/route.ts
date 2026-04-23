import { deleteTodo, updateTodo } from "@/lib/data-access/todo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const todoId = Number(id);

    if (!Number.isInteger(todoId)) {
      return Response.json({ error: "Invalid todo id." }, { status: 400 });
    }

    const body = (await request.json()) as {
      title?: string;
      completed?: boolean;
    };

    const data: { title?: string; completed?: boolean } = {};

    if (typeof body.title !== "undefined") {
      const title = body.title.trim();
      if (!title) {
        return Response.json(
          { error: "Title cannot be empty." },
          { status: 400 },
        );
      }
      data.title = title;
    }

    if (typeof body.completed === "boolean") {
      data.completed = body.completed;
    }

    const todo = await updateTodo(todoId, data);

    return Response.json(todo);
  } catch (error) {
    console.error("Failed to update todo", error);
    return Response.json({ error: "Failed to update todo." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const todoId = Number(id);

    if (!Number.isInteger(todoId)) {
      return Response.json({ error: "Invalid todo id." }, { status: 400 });
    }

    await deleteTodo(todoId);

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Failed to delete todo", error);
    return Response.json({ error: "Failed to delete todo." }, { status: 500 });
  }
}
