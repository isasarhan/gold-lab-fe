import { DefaultSession, DefaultUser } from "next-auth";
import { SessionUser } from "./user";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: SessionUser & DefaultSession["user"];
  }

  interface User extends SessionUser, DefaultUser {
    accessToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    user?: SessionUser;
  }
}
