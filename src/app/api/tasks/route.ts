import { NextRequest, NextResponse } from "next/server";
import { listTasks } from "@/lib/tasks/queries";
import { taskQuerySchema } from "@/lib/tasks/validation";

export async function GET(req: NextRequest) {
  const searchParams = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = taskQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query params", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await listTasks(parsed.data);
  return NextResponse.json(result);
}
