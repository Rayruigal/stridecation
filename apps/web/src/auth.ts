import NextAuth, { type NextAuthConfig } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@stridecation/db";

// Auth.js v5. Providers are conditional on the presence of their secrets so the
// app boots and is testable without Google/Resend credentials. JWT sessions are
// required for the Credentials (test-login) provider; the Prisma adapter still
// persists users for follows/docs/signals.
const providers: NextAuthConfig["providers"] = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }),
  );
}
if (process.env.RESEND_API_KEY) {
  providers.push(Resend({ apiKey: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM }));
}
// Test-only, flag-gated passwordless sign-in for local dev + e2e (which run a
// production build, so this cannot be gated on NODE_ENV). E2E_TEST_LOGIN must
// NEVER be set in a real deployment — it is absent from .env.example's deploy
// vars and called out in SECURITY.md. Signs in by email, upserting the user.
if (process.env.E2E_TEST_LOGIN === "1") {
  providers.push(
    Credentials({
      id: "test-login",
      name: "Test login",
      credentials: { email: { label: "Email", type: "email" }, consent: {} },
      async authorize(creds) {
        const email = typeof creds?.email === "string" ? creds.email.toLowerCase().trim() : "";
        if (!email) return null;
        const consent = creds?.consent === "true";
        // Consent is captured at signup (user create) and never overrides an
        // existing user's choice (SECURITY.md: explicit opt-in, defaults false).
        const user = await prisma.user.upsert({
          where: { email },
          create: { email, name: email.split("@")[0], consentEmailAlerts: consent },
          update: {},
        });
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  trustHost: true,
  pages: { signIn: "/signin" },
  providers,
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.id && session.user) session.user.id = token.id as string;
      return session;
    },
  },
});
