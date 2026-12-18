import type { RequestHandler } from "express";
import type { TokenService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import type { AuthCookies } from "../cookies/auth-cookies.js";

export function createRequireAuth(tokens: TokenService, cookies: AuthCookies): RequestHandler {
	return (req, res, next) => {
		const token = cookies.readAccess(req);
		if (!token) throw new UnauthorizedError();
		res.locals.userId = tokens.verifyAccess(token);
		next();
	};
}