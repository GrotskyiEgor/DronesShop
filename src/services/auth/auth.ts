import { Temporal } from "temporal-polyfill";
import type { PublicUser } from "../../domain/user/entity.js";
import { ConflictError, UnauthorizedError } from "../../shared/errors.js";
import type { AuthService, AuthServiceDeps } from "./auth.types.js";

const RESEND_COOLDOWN_MS = 60_000;

export function createAuthService({
	users, sessions, passwords, tokens, mailer, refreshTtlMs,
}: AuthServiceDeps): AuthService {
	const refreshExpiresAt = () =>
		Temporal.Now.instant().add({ milliseconds: refreshTtlMs });

	async function startSession(user: PublicUser) {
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
	}

	return {
		async register(input) {
			const email = input.email.trim().toLowerCase();
			const firstName = input.firstName.trim();

			if (await users.getByEmail(email)) throw new ConflictError("Email");

			const passwordHash = await passwords.hash(input.password);
			const token = tokens.signEmailVerification(email);

			await users.savePendingUser({
				email, firstName, passwordHash, tokenHash: tokens.hash(token),
			});
			await mailer.sendVerification({ to: email, firstName, token });
		},

		async verifyEmail(token) {
			const email = tokens.verifyEmailVerification(token);
			const pending = await users.getPendingUserByEmail(email);

			if (!pending || pending.tokenHash !== tokens.hash(token)) {
				throw new UnauthorizedError("Invalid or expired token");
			}

			const user = await users.create({
				email: pending.email,
				firstName: pending.firstName,
				passwordHash: pending.passwordHash,
			});
			await users.deletePendingUserById(pending.id);

			return startSession(user);
		},

		async resendVerification(rawEmail) {
			const email = rawEmail.trim().toLowerCase();
			const pending = await users.getPendingUserByEmail(email);
			if (!pending) return;

			if (Date.now() - pending.updatedAt.getTime() < RESEND_COOLDOWN_MS) return;

			const token = tokens.signEmailVerification(email);
			await users.updatePendingUserToken({ email, tokenHash: tokens.hash(token) });
			await mailer.sendVerification({ to: email, firstName: pending.firstName, token });
		},

		async login(input) {
			const email = input.email.trim().toLowerCase();
			const user = await users.getByEmail(email);
			if (!user || !(await passwords.verify(user.passwordHash, input.password))) {
				throw new UnauthorizedError("Invalid credentials");
			}
			return startSession(user);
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
		}
	};
}