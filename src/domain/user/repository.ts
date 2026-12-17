import type { PendingUser, PublicUser, User, UserWithPassword } from "./entity.js";

export type NewUser = Omit<User, "id" | "createdAt" | "updatedAt">;
export type NewPendingUser = Omit<PendingUser, "id" | "createdAt" | "updatedAt">;

export interface UserRepository {
	getByEmail(email: string): Promise<UserWithPassword | null>;
	getById(id: number): Promise<PublicUser | null>;
	create(data: NewUser): Promise<PublicUser>;
    createPendingUser(data: NewPendingUser): Promise<PendingUser>;
    getPendingUserByEmail(email: string): Promise<PendingUser | null>;
	deletePendingUserById(id: number): Promise<void>;
}