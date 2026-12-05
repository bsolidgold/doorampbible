"use client";

import { SessionProvider } from "next-auth/react";

/**
 * Wraps the app so the account button can read the session on the client.
 * Doing it this way, rather than reading the session in the server layout,
 * keeps every page statically rendered — the session is fetched once in the
 * background instead of forcing the whole site to render per request.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
