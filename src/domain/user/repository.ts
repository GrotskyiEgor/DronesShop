import { PublicUser, User, UserWithPassword, PendingUser } from "./entity";

export interface UpdatePendingUserToken {
	email: string;
	tokenHash: string;
}

export type NewUser = Omit<User, "id" | "createdAt" | "updatedAt">;
export type NewPendingUser = Omit<PendingUser, "id" | "createdAt" | "updatedAt">;

export interface UserRepository {
	getByEmail(email: string): Promise<UserWithPassword | null>;
	getById(id: number): Promise<PublicUser | null>;
	create(data: NewUser): Promise<PublicUser>;
	savePendingUser(data: NewPendingUser): Promise<void>;
	getPendingUserByEmail(email: string): Promise<PendingUser | null>;
	updatePendingUserToken(data: UpdatePendingUserToken): Promise<void>;
	deletePendingUserById(id: number): Promise<void>;
}