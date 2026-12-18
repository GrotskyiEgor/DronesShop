import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const registerSchema = z
	.object({
		email,
		password: z.string().min(8).max(128),
		confirmPassword: z.string().min(8).max(128),
		firstName: z.string().trim().min(1),
	})
	.refine((data) => data.password === data.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});
export type RegisterRequest = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
	email,
	password: z.string().min(1).max(128),
});
export type LoginRequest = z.infer<typeof loginSchema>;

export const verifyEmailSchema = z.object({ token: z.string().min(1) });
export type VerifyEmailRequest = z.infer<typeof verifyEmailSchema>;

export const resendVerificationSchema = z.object({ email });
export type ResendVerificationRequest = z.infer<typeof resendVerificationSchema>;