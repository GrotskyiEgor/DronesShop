import postgres, { type PostgresClient } from "@prisma/orm-postgres/runtime";
import type { Contract } from "./schema/contract.d.ts";
import contractJson from "./schema/contract.json" with { type: "json" };

export type Database = PostgresClient<Contract>;

export function createDb(url: string): Database {
    return postgres<Contract>({
        contract: contractJson as unknown as Contract,
        url,
    });
}