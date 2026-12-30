import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { login } from "./network/external/auth";
import { ApiError } from "./lib/api-error";
import { logger } from "./lib/logging";
import type { SessionUser } from "./types/user";

// Only what the UI needs ends up in the session cookie (never the password hash).
const toSessionUser = (user: any): SessionUser => ({
  _id: user._id,
  username: user.username,
  name: user.name,
  email: user.email,
  phone: user.phone,
  isSuperAdmin: user.isSuperAdmin,
  profileUrl: user.profileUrl,
  role: user.role,
  isApproved: user.isApproved,
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        if (
          !credentials ||
          typeof credentials.email !== "string" ||
          typeof credentials.password !== "string"
        ) {
          return null;
        }

        let data;
        try {
          data = await login(credentials.email, credentials.password);
        } catch (e) {
          // Wrong email/password is a normal outcome; anything else is already logged by the API client.
          if (e instanceof ApiError && e.isClientError) return null;
          throw e;
        }
        if (!data) return null;

        const { token, user } = data;
        if (!user?.isApproved) {
          logger.info("Login refused: account not approved", { userId: user?._id });
          return null;
        }

        return {
          ...toSessionUser(user),
          accessToken: token,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.user = toSessionUser(user);
      }
      return token;
    },

    async session({ session, token }) {
      if (token.accessToken) {
        session.accessToken = token.accessToken as string;
      }

      if (token.user) {
        session.user = token.user as any;
      }

      return session;
    },
  },
});
