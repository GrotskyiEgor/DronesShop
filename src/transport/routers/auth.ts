import { type RequestHandler, Router } from "express";
import {loginSchema, registerSchema, resendVerificationSchema, verifyEmailSchema,} from "../dto/auth/requests.js";
import type { AuthHandlers } from "../handlers/auth.js";
import { validate } from "../middlewares/validate.js";

export function createAuthRouter(
	handlers: AuthHandlers,
	requireAuth: RequestHandler,
) {
	const router = Router();
	router.post(
		"/register",
		validate({ body: registerSchema }),
		handlers.register,
	);
    
	router.post("/login", validate({ body: loginSchema }), handlers.login);
	router.post("/refresh", handlers.refresh);
	router.post("/logout", handlers.logout);
	router.post("/verify-email", validate({ body: verifyEmailSchema }), handlers.verifyEmail);
	router.post("/resend-verification", validate({ body: resendVerificationSchema }), handlers.resendVerification);
	router.get("/me", requireAuth, handlers.me);
	return router;
}