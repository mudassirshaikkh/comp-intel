import { NextRequest, NextResponse } from "next/server";
import { compareQuerySchema } from "@/lib/validation";
import { getCompareData } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const searchParams = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = compareQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query params", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { companies, role, level } = parsed.data;
  const result = await getCompareData(companies, role, level);

  if (!result) {
    return NextResponse.json(
      { error: "At least 2 valid companies are required to compare" },
      { status: 400 }
    );
  }

  return NextResponse.json(result);
}
