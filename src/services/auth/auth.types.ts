import type { RefreshSessionRepository } from "../../domain/refresh-session/repository.js";
import type { PublicUser } from "../../domain/user/entity.js";
import type { UserRepository } from "../../domain/user/repository.js";

export interface PasswordHasher {
	hash(password: string): Promise<string>;
	verify(hash: string, password: string): Promise<boolean>;
}

export interface TokenService {
	signAccess(userId: number): string;
	signRefresh(userId: number): string;
	verifyAccess(token: string): number;
	verifyRefresh(token: string): number;
	signEmailVerification(email: string): string;
	verifyEmailVerification(token: string): string;
	hash(token: string): string;
}

export interface VerificationMail {
	to: string;
	firstName: string;
	token: string;
}

export interface MailService {
	sendVerification(mail: VerificationMail): Promise<void>;
}

export interface AuthServiceDeps {
	users: UserRepository;
	sessions: RefreshSessionRepository;
	passwords: PasswordHasher;
	tokens: TokenService;
	mailer: MailService;
	refreshTtlMs: number;
}

export interface AuthTokens {
	accessToken: string;
	refreshToken: string;
}

export interface LoginInput {
	email: string;
	password: string;
}

export interface RegisterInput extends LoginInput {
	firstName: string;
}

export type AuthResult = { user: PublicUser } & AuthTokens;

export interface AuthService {
	register(input: RegisterInput): Promise<void>;
	verifyEmail(token: string): Promise<AuthResult>;
	resendVerification(email: string): Promise<void>;
	login(input: LoginInput): Promise<AuthResult>;
	refresh(refreshToken: string): Promise<AuthTokens>;
	me(userId: number): Promise<PublicUser>;
	logout(refreshToken?: string): Promise<void>;
}