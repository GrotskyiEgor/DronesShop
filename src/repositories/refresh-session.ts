import type { RefreshSessionRepository } from "../domain/refresh-session/repository.js";
import type { Database } from "../prisma/db.js";

export function createRefreshSessionRepository(
	database: Database,
): RefreshSessionRepository {
	return {
		async create(data) {
			await database.orm.public.RefreshSession.create(data);
		},

		async getByHash(hash) {
			return database.orm.public.RefreshSession.where({
				tokenHash: hash,
			}).first();
		},

		async rotate({ oldHash, newHash, expiresAt }) {
			const changed = await database.orm.public.RefreshSession.where({
				tokenHash: oldHash,
			}).update({ tokenHash: newHash, expiresAt });
            
			return changed !== null;
		},

		async deleteByHash(hash) {
			await database.orm.public.RefreshSession.where({
				tokenHash: hash,
			}).delete();
		},
	};
}