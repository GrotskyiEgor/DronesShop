import nodemailer from "nodemailer";
import type { MailService } from "../auth/auth.types.js";
import { verifyEmailTemplate } from "./templates/verify-email.js";

export interface MailServiceOptions {
	host: string;
	port: number;
	user: string;
	password: string;
	from: string;
	appUrl: string;
	verifyTtlMs: number;
}

export function createMailService(options: MailServiceOptions): MailService {
	const transporter = nodemailer.createTransport({
		host: options.host,
		port: options.port,
		secure: options.port === 465,
		...(options.user && { auth: { user: options.user, pass: options.password } }),
	});

	return {
		async sendVerification({ to, firstName, token }) {
			const link = `${options.appUrl}/verify-email?token=${encodeURIComponent(token)}`;
			await transporter.sendMail({
				from: options.from,
				to,
				...verifyEmailTemplate({
					firstName,
					link,
					token,
					ttlMinutes: Math.round(options.verifyTtlMs / 60000),
				}),
			});
		},
	};
}