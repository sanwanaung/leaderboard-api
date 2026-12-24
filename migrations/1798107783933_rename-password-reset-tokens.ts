import type { ColumnDefinitions, MigrationBuilder } from "node-pg-migrate";

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.renameTable("password-reset-tokens", "password_reset_tokens");
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.renameTable("password_reset_tokens", "password-reset-tokens");
}
