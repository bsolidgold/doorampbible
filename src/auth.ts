import NextAuth, { type NextAuthConfig } from "next-auth";
import Discord from "next-auth/providers/discord";
import Google from "next-auth/providers/google";
import { upsertUser } from "@/lib/accounts/db";

/**
 * Providers are only switched on when their credentials are actually present,
 * so the site deploys and runs perfectly well before any of this is wired up —
 * the account page just says accounts aren't ready yet instead of crashing.
 */
function enabledProviders() {
  const list: NextAuthConfig["providers"] = [];
  if (process.env.AUTH_DISCORD_ID && process.env.AUTH_DISCORD_SECRET) {
    list.push(Discord);
  }
  if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
    list.push(Google);
  }
  return list;
}

export type ProviderId = "discord" | "google";

/** Which sign-in buttons the UI should actually offer. */
export function availableProviders(): ProviderId[] {
  const ids: ProviderId[] = [];
  if (process.env.AUTH_DISCORD_ID && process.env.AUTH_DISCORD_SECRET) ids.push("discord");
  if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) ids.push("google");
  return ids;
}

export function authConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET) && availableProviders().length > 0;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: enabledProviders(),
  trustHost: true,
  pages: { signIn: "/account" },
  session: { strategy: "jwt" },
  callbacks: {
    /**
     * Sessions are JWTs, so there is no database round trip on each request.
     * The one time we do touch Postgres is at sign-in, to record the account
     * and hang onto our own id for it.
     */
    async jwt({ token, account, user }) {
      if (account && user) {
        token.provider = account.provider;
        try {
          const row = await upsertUser({
            provider: account.provider,
            providerAccountId: account.providerAccountId,
            displayName: user.name ?? "Dooramper",
            avatarUrl: user.image ?? null,
          });
          if (row) token.ndlId = row.id;
        } catch (err) {
          // A database hiccup should not stop someone signing in; they just
          // won't have a stored profile row until their next visit.
          console.error("ndl: could not record account on sign-in", err);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.ndlId = typeof token.ndlId === "string" ? token.ndlId : null;
        session.user.provider =
          typeof token.provider === "string" ? token.provider : null;
      }
      return session;
    },
  },
});

/**
 * auth() throws when AUTH_SECRET is missing, which is the normal state of this
 * site until the env vars are added. Callers want "nobody is signed in", not
 * an exception, so every read goes through here.
 */
export async function currentSession() {
  if (!authConfigured()) return null;
  try {
    return await auth();
  } catch (err) {
    console.error("ndl: session lookup failed", err);
    return null;
  }
}
