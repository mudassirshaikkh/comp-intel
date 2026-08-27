import { NextRequest, NextResponse } from "next/server";
import { getCompanyDetail } from "@/lib/queries";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const detail = await getCompanyDetail(slug);
  if (!detail) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  }

  return NextResponse.json(detail);
}
