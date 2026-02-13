// This file is required to silent type warnings for user object in next-auth
// I've extended user object module to store other information in token
import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      mobile: string;
      userId: number;
      username: string;
      email: string;
      role: string;
      permissions: string[];
      socketToken?: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    userId: number;
    username: string;
    email: string;
    role: string;
    permissions: string[];
  }

  interface Token {
    userId: number;
    username: string;
    email: string;
    role: string;
    permissions: string[];
    socketToken?: string;
  }
}

declare module "@auth/core/adapters" {
  interface AdapterUser {
    userId: number;
    username: string;
    email: string;
    role: string;
    permissions: string[];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    userId: number;
    username: string;
    email: string;
    role: string;
    permissions: string[];
    socketToken?: string;
  }
}
