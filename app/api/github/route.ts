import { NextResponse } from "next/server";
import { fetchGhStats } from "@/lib/github";
export async function GET(req: Request) {
  const username = new URL(req.url).searchParams.get("username") || "";
  if (!username) return NextResponse.json({ error: "username required" }, { status: 400 });
  try { return NextResponse.json(await fetchGhStats(username)); }
  catch (e) { return NextResponse.json({ error: String(e) }, { status: 502 }); }
}
