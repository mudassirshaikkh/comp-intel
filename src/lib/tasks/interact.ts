import { prisma } from "@/lib/prisma";
import type { InteractionType } from "@/generated/prisma/enums";

const COUNT_FIELD: Record<InteractionType, "likeCount" | "saveCount" | "subscriberCount"> = {
  LIKE: "likeCount",
  SAVE: "saveCount",
  SUBSCRIBE: "subscriberCount",
};

// Toggles a like/save/subscribe for this (task, client) pair and keeps the
// denormalized counter on Task in sync in the same transaction, so list-page
// counts never drift from the interaction rows that back them.
export async function toggleInteraction(taskId: string, clientId: string, type: InteractionType) {
  const field = COUNT_FIELD[type];

  return prisma.$transaction(async (tx) => {
    const existing = await tx.taskInteraction.findUnique({
      where: { taskId_clientId_type: { taskId, clientId, type } },
    });

    if (existing) {
      await tx.taskInteraction.delete({ where: { id: existing.id } });
      const task = await tx.task.update({
        where: { id: taskId },
        data: { [field]: { decrement: 1 } },
      });
      return { active: false, task };
    }

    await tx.taskInteraction.create({ data: { taskId, clientId, type } });
    const task = await tx.task.update({
      where: { id: taskId },
      data: { [field]: { increment: 1 } },
    });
    return { active: true, task };
  });
}
