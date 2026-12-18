import type { RequestHandler } from "express";
import type { AuthService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import type { AuthCookies } from "../cookies/auth-cookies.js";
import type { LoginRequest, RegisterRequest, VerifyEmailRequest, ResendVerificationRequest } from "../dto/auth/requests.js";
import type { AuthUserResponse } from "../dto/auth/response.js";
import type { MessageResponse, NoParams } from "../dto/common.js";

export interface AuthHandlers {
	register: RequestHandler<NoParams, MessageResponse, RegisterRequest>;
	verifyEmail: RequestHandler<NoParams, { user: AuthUserResponse }, VerifyEmailRequest>;
	resendVerification: RequestHandler<NoParams, MessageResponse, ResendVerificationRequest>;
	login: RequestHandler<NoParams, { user: AuthUserResponse }, LoginRequest>;
	refresh: RequestHandler<NoParams, MessageResponse>;
	me: RequestHandler<NoParams, AuthUserResponse>;
	logout: RequestHandler<NoParams, MessageResponse>;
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
			await service.register(req.body);
			res.status(202).json({ message: "Verification email sent" });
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
			const result = await service.verifyEmail(req.body.token);
			cookies.set(res, result);
			res.status(200).json({ user: result.user });
		},
		async resendVerification(req, res) {
			await service.resendVerification(req.body.email);
			res.status(202).json({ message: "If the registration is pending, a new email was sent" });
		}
	};
}