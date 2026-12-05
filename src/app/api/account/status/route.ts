import { NextResponse } from "next/server";
import { availableProviders, authConfigured } from "@/auth";
import { isDbConfigured } from "@/lib/accounts/db";

export const dynamic = "force-dynamic";

/** Lets the client know whether sign-in is wired up, and with which services. */
export async function GET() {
  return NextResponse.json({
    ready: authConfigured(),
    providers: availableProviders(),
    database: isDbConfigured(),
  });
}
