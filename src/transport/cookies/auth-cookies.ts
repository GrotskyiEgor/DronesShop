import type { CookieOptions, Request, Response } from "express";
import { config } from "../../config.js";
import type { AuthTokens } from "../../services/auth/auth.types.js";
import { AUTH_COOKIE, REFRESH_COOKIE_PATH } from "../../shared/constants/auth.js";

export interface AuthCookiesOptions {
	accessTtlMs: number;
	refreshTtlMs: number;
}

export interface AuthCookies {
	set(res: Response, tokens: AuthTokens): void;
	clear(res: Response): void;
	readAccess(req: Request): string | undefined;
	readRefresh(req: Request): string | undefined;
	setPendingEmail(res: Response, email: string): void;
	clearPendingEmail(res: Response): void;
	readPendingEmail(req: Request): string | undefined;	
}

const base: CookieOptions = { httpOnly: true, sameSite: "lax" };
const access: CookieOptions = { ...base, path: "/" };
const refresh: CookieOptions = { ...base, path: REFRESH_COOKIE_PATH };
const pendingEmail: CookieOptions = { ...base, path: "/" };

const readString = (value: unknown) => (typeof value === "string" ? value : undefined);

export function createAuthCookies({ accessTtlMs, refreshTtlMs }: AuthCookiesOptions): AuthCookies {
	return {
		set(res, tokens) {
			res.cookie(AUTH_COOKIE.ACCESS, tokens.accessToken, { ...access, maxAge: accessTtlMs });
			res.cookie(AUTH_COOKIE.REFRESH, tokens.refreshToken, { ...refresh, maxAge: refreshTtlMs });
		},
		clear(res) {
			res.clearCookie(AUTH_COOKIE.ACCESS, access);
			res.clearCookie(AUTH_COOKIE.REFRESH, refresh);
		},
		readAccess: (req) => readString(req.cookies?.[AUTH_COOKIE.ACCESS]),
		readRefresh: (req) => readString(req.cookies?.[AUTH_COOKIE.REFRESH]),
		setPendingEmail(res, email) {
			res.cookie("pendingEmail", email, { ...pendingEmail, maxAge: config.emailCookieTime });
		},
		clearPendingEmail(res) {
			res.clearCookie("pendingEmail", pendingEmail);
		},
		readPendingEmail: (req) => readString(req.cookies?.pendingEmail),
	};
}