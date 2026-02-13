import type { NextAuthConfig } from "next-auth";
import { generateSocketToken } from "./src/lib/socket-token";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      // store additional information in token
      if (user) {
        token.userId = user.userId;
        token.username = user.username;
        token.email = user.email;
        token.role = user.role;
        token.permissions = user.permissions;

        // Generate socket token for WebSocket authentication
        token.socketToken = generateSocketToken({
          userId: user.userId,
          username: user.username,
          email: user.email,
          role: user.role,
          permissions: user.permissions,
        });
      }
      return token;
    },
    session: async ({ session, token }) => {
      // store additional information in session
      session.user.userId = token.userId;
      session.user.username = token.username;
      session.user.email = token.email;
      session.user.role = token.role;
      session.user.permissions = token.permissions;
      session.user.socketToken = token.socketToken;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
