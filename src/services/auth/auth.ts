import { randomInt } from "node:crypto";
import { Temporal } from "temporal-polyfill";
import { InvalidDataError, UnauthorizedError } from "../../shared/errors.js";
import { verifyEmailTemplate } from "../email/templates/verify-email.js";
import type { AuthService, AuthServiceDeps } from "./auth.types.js";

function generateVerificationCode(): string {
	const digits = randomInt(0, 1000000).toString().padStart(6, "0");
	const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
	const letters = Array.from({ length: 6}, () => alphabet.charAt(randomInt(0, alphabet.length)));

	return [...digits, ...letters]
		.sort(() => randomInt(0, 2) - 1)
		.join("");
}

export function createAuthService({
	users,
	sessions,
	passwords,
	tokens,
	refreshTtlMs,
}: AuthServiceDeps): AuthService {
	const refreshExpiresAt = () =>
		Temporal.Now.instant().add({ milliseconds: refreshTtlMs });

	return {
		async register(input) {
            const firstName = input.firstName.trim();
			const email = input.email.trim().toLowerCase();
            const password = input.password.trim();
            const confirmPassword = input.confirmPassword.trim();

            if (password !== confirmPassword) {
                throw new InvalidDataError("Passwor and confirm password not same,");
            }
            
            const token = generateVerificationCode()
            console.log(token)
            verifyEmailTemplate(token)
            const tokenHash = tokens.hash(token);
			const passwordHash = await passwords.hash(password);
			const user = await users.createPendingUser({ email, passwordHash, firstName, tokenHash});
			return { id: user.id, email: user.email };
		},
		async login(input) {
			const email = input.email.trim().toLowerCase();
			const user = await users.getByEmail(email);

			if (
				!user ||
				!(await passwords.verify(user.passwordHash, input.password))
			) {
				throw new UnauthorizedError("Invalid credentials");
			}

			const refreshToken = tokens.signRefresh(user.id);

			await sessions.create({
				userId: user.id,
				expiresAt: new Date(refreshExpiresAt().epochMilliseconds),
				tokenHash: tokens.hash(refreshToken),
			});

			return {
				user: { id: user.id, email: user.email },
				accessToken: tokens.signAccess(user.id),
				refreshToken,
			};
		},
		async refresh(refreshToken) {
			const userId = tokens.verifyRefresh(refreshToken);
			const refreshHash = tokens.hash(refreshToken);
			const session = await sessions.getByHash(refreshHash);
			if (!session || session.userId !== userId) {
				throw new UnauthorizedError();
			}

			const isExpired =
            Temporal.Instant.compare(
                Temporal.Instant.fromEpochMilliseconds(session.expiresAt.getTime()),
                Temporal.Now.instant(),
            ) <= 0;
			if (isExpired) throw new UnauthorizedError();

			const user = await users.getById(userId);
			if (!user) throw new UnauthorizedError();

			const newRefreshToken = tokens.signRefresh(user.id);
			const rotated = await sessions.rotate({
				oldHash: refreshHash,
				newHash: tokens.hash(newRefreshToken),
				expiresAt: new Date(refreshExpiresAt().epochMilliseconds),
			});
			if (!rotated) throw new UnauthorizedError();

			return {
				accessToken: tokens.signAccess(user.id),
				refreshToken: newRefreshToken,
			};
		},
		async me(userId) {
			const user = await users.getById(userId);
			if (!user) throw new UnauthorizedError();
			return { id: user.id, email: user.email };
		},
		async logout(token) {
			if (!token) {
				return;
			}
			await sessions.deleteByHash(tokens.hash(token));
		},
		async verifyEmail(token, email) {
			const tokenHash = tokens.hash(token);
			const pendingUser = await users.getPendingUserByEmail(email);

			if (!pendingUser) {
				throw new UnauthorizedError("Pending user not found");
			}

			if (pendingUser.tokenHash !== tokenHash) {
				throw new UnauthorizedError("Invalid token or email");
			}

			const user = await users.create({
				firstName: pendingUser.firstName,
				email: pendingUser.email,
				passwordHash: pendingUser.passwordHash,
			});

			await users.deletePendingUserById(pendingUser.id);
            return;
		},
	};
}