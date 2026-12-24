import {
  PgLiteral,
  type ColumnDefinitions,
  type MigrationBuilder,
} from "node-pg-migrate";

export const shorthands: ColumnDefinitions = {
  id: {
    type: "uuid",
    primaryKey: true,
    notNull: true,
    default: new PgLiteral("uuidv4()"),
  },
  created_at: {
    type: "timestamptz",
    notNull: true,
    default: new PgLiteral("current_timestamp"),
  },
};

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("password_reset_tokens", {
    id: "id",
    user_id: {
      type: "uuid",
      notNull: true,
      unique: true,
      references: "users",
      onDelete: "CASCADE",
    },
    code_hash: {
      type: "text",
      notNull: true,
      unique: true,
    },
    expires_at: {
      type: "timestamptz",
      notNull: true,
    },
    attempts: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    created_at: "created_at",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("password_reset_tokens");
}
