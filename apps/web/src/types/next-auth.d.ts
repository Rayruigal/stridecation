import type { DefaultSession } from "next-auth";

// Expose the DB user id on the session (set in the jwt/session callbacks).
declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}
