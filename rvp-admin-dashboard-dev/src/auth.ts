import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "../auth.config";
import { getUser } from "./data-access/admin";
import { loginFormSchema } from "./form-schemas/login";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      authorize: async (credentials) => {
        const parsedCredentials = loginFormSchema.safeParse(credentials);

        if (parsedCredentials.success) {
          const { username, password } = parsedCredentials.data;

          const user = await getUser(username, password);
          return user;
        }

        console.log("Invalid credentials");
        return null;
      },
    }),
  ],
});
