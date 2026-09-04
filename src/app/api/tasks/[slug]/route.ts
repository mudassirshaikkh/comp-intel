import { NextRequest, NextResponse } from "next/server";
import { getTaskDetail, getTaskInteractionState } from "@/lib/tasks/queries";
import { getClientId } from "@/lib/tasks/client-id";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const detail = await getTaskDetail(slug);
  if (!detail) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const clientId = await getClientId();
  const interactions = await getTaskInteractionState(detail.task.id, clientId);

  return NextResponse.json({ ...detail, interactions });
}
