import { NextResponse, type NextRequest } from "next/server";
import { handlers, authConfigured } from "@/auth";

/**
 * Until the sign-in keys are set, Auth.js answers every request with a 500,
 * which would put errors in the console on every page of the site. While it's
 * unconfigured we answer the session check ourselves with "nobody is signed
 * in" and turn away anything that would actually start a sign-in.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ nextauth: string[] }> }) {
  if (!authConfigured()) {
    const { nextauth } = await ctx.params;
    if (nextauth?.[0] === "session") return NextResponse.json({});
    if (nextauth?.[0] === "providers") return NextResponse.json({});
    return NextResponse.json({ error: "Accounts are not set up yet." }, { status: 503 });
  }
  return handlers.GET(req);
}

export async function POST(req: NextRequest) {
  if (!authConfigured()) {
    return NextResponse.json({ error: "Accounts are not set up yet." }, { status: 503 });
  }
  return handlers.POST(req);
}
