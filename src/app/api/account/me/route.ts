import { NextResponse } from "next/server";
import { currentSession } from "@/auth";
import { getUserById, isDbConfigured } from "@/lib/accounts/db";

export const dynamic = "force-dynamic";

/** The signed-in player's stored profile row, for the account page. */
export async function GET() {
  const session = await currentSession();
  const id = session?.user?.ndlId;
  if (!id || !isDbConfigured()) return NextResponse.json({ user: null });

  try {
    return NextResponse.json({ user: await getUserById(id) });
  } catch (err) {
    console.error("ndl: profile lookup failed", err);
    return NextResponse.json({ user: null });
  }
}
