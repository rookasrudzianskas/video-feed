import { redirect } from "next/navigation";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { jsonError } from "@video-feed/shared";

import { env } from "../env";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const allowlistedEmails = env.ADMIN_EMAIL_ALLOWLIST.split(",")
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

const roleRank = {
  VIEWER: 0,
  EDITOR: 1,
  ADMIN: 2,
} as const;

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const credentials = credentialsSchema.safeParse(rawCredentials);
        if (!credentials.success) {
          return null;
        }

        const email = credentials.data.email.toLowerCase();
        if (!allowlistedEmails.includes(email)) {
          return null;
        }

        if (credentials.data.password !== env.ADMIN_DEMO_PASSWORD) {
          return null;
        }

        return {
          id: email,
          email,
          name: email.split("@")[0],
          role: "ADMIN" as const,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? session.user.email ?? "unknown";
        session.user.role = (token.role as "ADMIN" | "EDITOR" | "VIEWER" | undefined) ?? "VIEWER";
      }

      return session;
    },
  },
});

export async function requirePageRole(requiredRole: keyof typeof roleRank) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (roleRank[session.user.role] < roleRank[requiredRole]) {
    redirect("/admin/login");
  }

  return session;
}

export async function requireApiRole(requiredRole: keyof typeof roleRank) {
  const session = await auth();

  if (!session?.user) {
    return jsonError("UNAUTHORIZED", "Authentication required", 401);
  }

  if (roleRank[session.user.role] < roleRank[requiredRole]) {
    return jsonError("FORBIDDEN", "Insufficient role", 403);
  }

  return session;
}
