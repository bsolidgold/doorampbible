import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      /** Our own ndl_users.id, null if the database was unreachable. */
      ndlId: string | null;
      /** "discord" or "google". */
      provider: string | null;
    } & DefaultSession["user"];
  }
}
