#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1027dc728ff58ed9f265a104c696094f588ada24287a65e4bae489c459fdaebf/contract';
import startContract from '../../snapshots/1027dc728ff58ed9f265a104c696094f588ada24287a65e4bae489c459fdaebf/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c529f6b755bf91259bc3f382d94881baef9565eb497b70066727d144cf333e85/contract';
import endContract from '../../snapshots/c529f6b755bf91259bc3f382d94881baef9565eb497b70066727d144cf333e85/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameColumn({
        schema: 'public',
        table: 'User',
        column: 'hashPassword',
        to: 'passwordHash',
      }),
      this.dropNotNull({ schema: 'public', table: 'User', column: 'lastName' }),
      this.dropNotNull({ schema: 'public', table: 'User', column: 'middleName' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
