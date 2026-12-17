import type { RequestHandler } from "express";
import type { AuthService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import type { AuthCookies } from "../cookies/auth-cookies.js";
import type { LoginRequest, RegisterRequest } from "../dto/auth/requests.js";
import type { AuthUserResponse } from "../dto/auth/response.js";
import type { MessageResponse, NoParams } from "../dto/common.js";

export interface AuthHandlers {
	register: RequestHandler<NoParams, AuthUserResponse, RegisterRequest>;
	login: RequestHandler<NoParams, { user: AuthUserResponse }, LoginRequest>;
	refresh: RequestHandler<NoParams, MessageResponse>;
	me: RequestHandler<NoParams, AuthUserResponse>;
	logout: RequestHandler<NoParams, MessageResponse>;
	verifyEmail: RequestHandler<{ token: string }, MessageResponse>;
}

export interface AuthHandlersDeps {
	service: AuthService;
	cookies: AuthCookies;
}

export function createAuthHandlers({
	service,
	cookies,
}: AuthHandlersDeps): AuthHandlers {
	return {
		async register(req, res) {
			const user = await service.register(req.body);
			cookies.setPendingEmail(res, user.email);
			res.status(201).json(user);
		},
		async login(req, res) {
			const result = await service.login(req.body);
			cookies.set(res, result);
			res.status(200).json({ user: result.user });
		},
		async refresh(req, res) {
			const token = cookies.readRefresh(req);
			if (!token) throw new UnauthorizedError();
			const tokens = await service.refresh(token);
			cookies.set(res, tokens);
			res.status(200).json({ message: "Tokens updated" });
		},
		async me(_req, res) {
			const userId = res.locals.userId;
			if (userId === undefined) throw new UnauthorizedError();
			const user = await service.me(userId);
			res.status(200).json(user);
		},
		async logout(req, res) {
			await service.logout(cookies.readRefresh(req));
			cookies.clear(res);
			res.status(200).json({ message: "successfully logged out" });
		},
		async verifyEmail(req, res) {
			const email = cookies.readPendingEmail(req);
			if (!email) throw new UnauthorizedError();
			await service.verifyEmail(req.params.token, email);
			cookies.clearPendingEmail(res);
			res.status(200).json({ message: "Email verified successfully" });
		},
	};
}