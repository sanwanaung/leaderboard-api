import type { ColumnDefinitions, MigrationBuilder } from "node-pg-migrate";

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`
    DO $$
    BEGIN
      IF to_regclass('public."password-reset-tokens"') IS NOT NULL
         AND to_regclass('public.password_reset_tokens') IS NULL THEN
        ALTER TABLE "password-reset-tokens" RENAME TO password_reset_tokens;
      END IF;
    END
    $$;
  `);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  // Keep the canonical table name when rolling back later migrations.
}
