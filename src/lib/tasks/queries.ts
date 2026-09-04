import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { TaskQuery } from "./validation";

function sortOrder(sort: TaskQuery["sort"]): Prisma.TaskOrderByWithRelationInput[] {
  switch (sort) {
    case "popular":
      return [{ likeCount: "desc" }, { createdAt: "desc" }];
    case "new":
      return [{ createdAt: "desc" }];
    case "free":
      return [{ likeCount: "desc" }];
    case "top-rated":
      return [{ subscriberCount: "desc" }, { likeCount: "desc" }];
    case "trending":
    default:
      return [{ featured: "desc" }, { likeCount: "desc" }, { subscriberCount: "desc" }];
  }
}

export async function listTasks(query: TaskQuery) {
  const where: Prisma.TaskWhereInput = {
    ...(query.category && { category: query.category }),
    ...(query.sort === "free" && { pricing: "FREE" }),
    ...(query.q && {
      OR: [
        { name: { contains: query.q, mode: "insensitive" } },
        { tagline: { contains: query.q, mode: "insensitive" } },
        { category: { contains: query.q, mode: "insensitive" } },
      ],
    }),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: sortOrder(query.sort),
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { _count: { select: { tools: true } } },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    },
  };
}

export type TaskListItem = Awaited<ReturnType<typeof listTasks>>["tasks"][number];
export type TaskDetail = NonNullable<Awaited<ReturnType<typeof getTaskDetail>>>;

export async function getTaskDetail(slug: string) {
  const task = await prisma.task.findUnique({
    where: { slug },
    include: {
      tools: {
        include: { tool: true },
        orderBy: { rank: "asc" },
      },
    },
  });
  if (!task) return null;

  const useCases = [...new Set(task.tools.map((t) => t.useCase))];
  const spotlight = task.tools[0] ?? null;

  return { task, useCases, spotlight };
}

export async function getTaskInteractionState(taskId: string, clientId: string | null) {
  if (!clientId) return { liked: false, saved: false, subscribed: false };

  const rows = await prisma.taskInteraction.findMany({
    where: { taskId, clientId },
    select: { type: true },
  });
  const types = new Set(rows.map((r) => r.type));
  return {
    liked: types.has("LIKE"),
    saved: types.has("SAVE"),
    subscribed: types.has("SUBSCRIBE"),
  };
}
