import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { interactionSchema } from "@/lib/tasks/validation";
import { toggleInteraction } from "@/lib/tasks/interact";
import { getOrCreateClientId } from "@/lib/tasks/client-id";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  const parsed = interactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const task = await prisma.task.findUnique({ where: { slug }, select: { id: true } });
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const clientId = await getOrCreateClientId();
  const { active, task: updated } = await toggleInteraction(task.id, clientId, parsed.data.type);

  return NextResponse.json({
    active,
    likeCount: updated.likeCount,
    saveCount: updated.saveCount,
    subscriberCount: updated.subscriberCount,
  });
}
