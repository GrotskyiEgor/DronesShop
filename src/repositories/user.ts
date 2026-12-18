import type { UserRepository } from "../domain/user/repository.js";
import type { Database } from "../prisma/db.js";
import { ConflictError } from "../shared/errors.js";

export function createUserRepository(database: Database): UserRepository {
	return {
		async getByEmail(email) {
			const user = await database.orm.public.User.where({ email }).first();
	        return user && { id: user.id, email: user.email, passwordHash: user.passwordHash };
		},
        async getPendingUserByEmail(email) {
            return await database.orm.public.PendingUser.where({ email }).first();
        },
		async create(data) {
			try {
                
				return await database.orm.public.User.create(data);
			} catch (error) {
				if (
					error instanceof Error &&
					"sqlState" in error &&
					error.sqlState === "23505"
				) {
					throw new ConflictError("Email");
				}
				throw error;
			}
		},
        async savePendingUser(data) {
			const table = database.orm.public.PendingUser;
			const existing = await table.where({ email: data.email }).first();
			if (existing) {
				await table.where({ email: data.email }).update(data);
			} else {
				await table.create(data);
			}
		},
		async updatePendingUserToken({ email, tokenHash }) {
			await database.orm.public.PendingUser.where({ email }).update({ tokenHash });
		},
		async getById(id) {
			return database.orm.public.User.where({ id: id }).first();
		},
		async deletePendingUserById(id) {
			await database.orm.public.PendingUser.where({ id }).delete();
		},
	};
}