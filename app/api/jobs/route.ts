import { NextResponse } from "next/server";
import { getDriver, getDriverName } from "@/lib/queue";

export const runtime = "nodejs";

export async function GET() {
  const driver = await getDriver();
  const jobs = await driver.getJobs();
  return NextResponse.json({ driver: getDriverName(), jobs });
}
