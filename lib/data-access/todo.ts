import { prisma } from "@/lib/prisma";

type UpdateTodoInput = {
  title?: string;
  completed?: boolean;
};

export async function listTodos() {
  return prisma.todo.findMany({
    orderBy: {
      id: "desc",
    },
  });
}

export async function createTodo(title: string) {
  return prisma.todo.create({
    data: {
      title,
    },
  });
}

export async function updateTodo(id: number, data: UpdateTodoInput) {
  return prisma.todo.update({
    where: { id },
    data,
  });
}

export async function deleteTodo(id: number) {
  return prisma.todo.delete({
    where: { id },
  });
}
