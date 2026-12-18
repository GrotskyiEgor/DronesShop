import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";
import type { TokenService } from "../services/auth/auth.types.js";
import { UnauthorizedError } from "../shared/errors.js";

type TokenKind = "access" | "refresh";

export interface TokenServiceOptions {
	accessSecret: string;
	refreshSecret: string;
	verifySecret: string;
	verifyTtlMs: number;
	accessTtlMs: number;
	refreshTtlMs: number;
}

interface SignParams {
	userId: number;
	type: TokenKind;
	secret: string;
	ttlMs: number;
}

interface VerifyParams {
	token: string;
	type: TokenKind;
	secret: string;
}



export function createTokenService(options: TokenServiceOptions): TokenService {
	function sign({ userId, type, secret, ttlMs }: SignParams): string {
		return jwt.sign({ type }, secret, {
			algorithm: "HS256",
			subject: String(userId),
			expiresIn: Math.floor(ttlMs / 1000),
			jwtid: randomUUID(),
		});
	}

	function verify({ token, type, secret }: VerifyParams): number {
		try {
			const data = jwt.verify(token, secret, { algorithms: ["HS256"] });
			if (
				typeof data === "string" ||
				data.type !== type ||
				typeof data.sub !== "string"
			)
				throw new Error();
			const userId = Number(data.sub);
			if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error();
			return userId;
		} catch {
			throw new UnauthorizedError();
		}
	}

	

	return {
		signAccess: (userId) =>
			sign({
				userId,
				type: "access",
				secret: options.accessSecret,
				ttlMs: options.accessTtlMs,
			}),
		signRefresh: (userId) =>
			sign({
				userId,
				type: "refresh",
				secret: options.refreshSecret,
				ttlMs: options.refreshTtlMs,
			}),
		verifyAccess: (token) =>
			verify({
				token,
				type: "access",
				secret: options.accessSecret,
			}),
		verifyRefresh: (token) =>
			verify({
				token,
				type: "refresh",
				secret: options.refreshSecret,
			}),
		hash: (token) => createHash("sha256").update(token).digest("hex"),
		signEmailVerification: (email) =>
			jwt.sign({ type: "verify-email" }, options.verifySecret, {
				algorithm: "HS256",
				subject: email,
				expiresIn: Math.floor(options.verifyTtlMs / 1000),
				jwtid: randomUUID(),
			}),
		verifyEmailVerification: (token) => {
			try {
				const data = jwt.verify(token, options.verifySecret, { algorithms: ["HS256"] });
				if (
					typeof data === "string" ||
					data.type !== "verify-email" ||
					typeof data.sub !== "string"
				)
					throw new Error();
				return data.sub;
			} catch {
				throw new UnauthorizedError("Invalid or expired token");
			}
		},
	};
}