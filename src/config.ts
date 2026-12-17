import "dotenv/config";

function required(name: string): string {
	const value = process.env[name];
	if (!value) throw new Error(`${name} is not defined`);
	return value;
}

function positiveInt(name: string, fallback: number): number {
	const raw = process.env[name];
	if (raw === undefined || raw === "") return fallback;
	const value = Number(raw);

	if (!Number.isSafeInteger(value) || value <= 0) {
		throw new Error(`${name} must be a positive integer`);
	}
	return value;
}

export const config = {
	port: positiveInt("PORT", 3000),
	databaseUrl: required("DATABASE_URL"),
	corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3001",
	passwordPepper: Buffer.from(required("PASSWORD_PEPPER"), "hex"),
    emailCookieTime: positiveInt("TOKEN_VERIFY_TIME", 1000 * 60 * 60 * 24),
	appUrl: process.env.APP_URL ?? "http://localhost:3001",
	jwt: {
		accessSecret: required("JWT_ACCESS_SECRET"),
		refreshSecret: required("JWT_REFRESH_SECRET"),
		accessTtlMs: positiveInt("TOKEN_ACCESS_TIME", 15 * 60 * 1000),
		refreshTtlMs: positiveInt("TOKEN_REFRESH_TIME", 7 * 24 * 60 * 60 * 1000),
		verifySecret: required("JWT_VERIFY_SECRET"),
		verifyTtlMs: positiveInt("TOKEN_VERIFY_TIME", 30 * 60 * 1000),
	},
	smtp: {
		host: required("SMTP_HOST"),
		port: positiveInt("SMTP_PORT", 587),
		user: process.env.SMTP_USER ?? "",
		password: process.env.SMTP_PASSWORD ?? "",
		from: required("SMTP_FROM"),
	},
	
} as const;

export type Config = typeof config;