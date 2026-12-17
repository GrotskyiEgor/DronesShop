import nodemailer from "nodemailer";
import { config } from "../../config.js";
import { verifyEmailTemplate } from "./templates/verify-email.js";

const transporter = nodemailer.createTransport({
	host: config.smtp.host,
	port: config.smtp.port,
	secure: config.smtp.port === 465,
	...(config.smtp.user && {
		auth: { user: config.smtp.user, pass: config.smtp.password },
	}),
});

export class EmailService {
	async sendVerification(to: string, token: string) {
		// const link = `${config.appUrl}/verify-email?token=${token}`;

		await transporter.sendMail({
			from: config.smtp.from,
			to,
			// ...verifyEmailTemplate(link, token),
            ...verifyEmailTemplate(token),
		});
	}
}
