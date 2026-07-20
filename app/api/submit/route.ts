import { NextResponse } from "next/server";
import { getDriver } from "@/lib/queue";
import { submitSchema } from "@/lib/submit-schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
  }

  const driver = await getDriver();
  const { jobId } = await driver.enqueue(parsed.data);
  return NextResponse.json({ jobId }, { status: 202 });
}
