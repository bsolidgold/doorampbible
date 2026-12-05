import { neon } from "@neondatabase/serverless";

/**
 * The site has to keep working before anyone has wired a database up, so every
 * call in here is written to no-op rather than throw when DATABASE_URL is
 * missing. A league site that 500s because an env var is absent is worse than
 * one that simply has no accounts yet.
 */
export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

let cached: ReturnType<typeof neon> | null = null;

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!cached) cached = neon(url);
  return cached;
}

export type NdlUser = {
  id: string;
  provider: string;
  providerAccountId: string;
  displayName: string;
  avatarUrl: string | null;
  createdAt: string;
  lastSeenAt: string;
};

/**
 * Called on every sign-in. Inserts the account the first time we see it and
 * refreshes the display name, avatar and last-seen stamp on every visit after
 * that, so a Discord rename shows up here without the player doing anything.
 */
export async function upsertUser(input: {
  provider: string;
  providerAccountId: string;
  displayName: string;
  avatarUrl: string | null;
}): Promise<NdlUser | null> {
  const db = sql();
  if (!db) return null;

  const rows = (await db`
    INSERT INTO ndl_users (provider, provider_account_id, display_name, avatar_url)
    VALUES (${input.provider}, ${input.providerAccountId}, ${input.displayName}, ${input.avatarUrl})
    ON CONFLICT (provider, provider_account_id) DO UPDATE
      SET display_name = EXCLUDED.display_name,
          avatar_url   = EXCLUDED.avatar_url,
          last_seen_at = now()
    RETURNING id, provider, provider_account_id, display_name, avatar_url,
              created_at, last_seen_at
  `) as Record<string, unknown>[];

  return rows[0] ? toUser(rows[0]) : null;
}

export async function getUserById(id: string): Promise<NdlUser | null> {
  const db = sql();
  if (!db) return null;
  const rows = (await db`
    SELECT id, provider, provider_account_id, display_name, avatar_url,
           created_at, last_seen_at
    FROM ndl_users WHERE id = ${id}
  `) as Record<string, unknown>[];
  return rows[0] ? toUser(rows[0]) : null;
}

/** How many players have signed in at least once. Shown on the account page. */
export async function countUsers(): Promise<number | null> {
  const db = sql();
  if (!db) return null;
  const rows = (await db`SELECT count(*)::int AS n FROM ndl_users`) as {
    n: number;
  }[];
  return rows[0]?.n ?? 0;
}

function toUser(row: Record<string, unknown>): NdlUser {
  return {
    id: String(row.id),
    provider: String(row.provider),
    providerAccountId: String(row.provider_account_id),
    displayName: String(row.display_name),
    avatarUrl: row.avatar_url == null ? null : String(row.avatar_url),
    createdAt: new Date(row.created_at as string).toISOString(),
    lastSeenAt: new Date(row.last_seen_at as string).toISOString(),
  };
}
