
export interface IUser {
    _id: string
    username: string;
    name: string;
    email: string;
    password: string;
    phone: string;
    isSuperAdmin: boolean;
    profileUrl: string;
    role: Role | string;
    isApproved: boolean;
}

/** The user as stored in the NextAuth session/JWT. */
export type SessionUser = Omit<IUser, "password">;

export enum Role {
    Admin = 'admin',
    User = 'user',
    Manager = 'manager',
    Moderator = 'moderator',
}
