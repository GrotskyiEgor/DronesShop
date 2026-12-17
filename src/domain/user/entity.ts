export interface User {
	id: number;
	email: string;
	firstName: string;
	lastName?: string | null;
	middleName?: string | null;
	passwordHash: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface PendingUser {
	id: number;
	email: string;
	firstName: string;
	passwordHash: string;
    tokenHash: string;
	createdAt: Date;
	updatedAt: Date;
}

export type PublicUser = Pick<User, "id" | "email">;
export type UserWithPassword = Pick<User, "id" | "email" | "passwordHash">;