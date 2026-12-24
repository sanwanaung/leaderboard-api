import {
  type MigrationBuilder,
  type ColumnDefinitions,
  PgLiteral,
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
  pgm.alterColumn("users", "created_at", {
    type: "timestamptz",
    using: "created_at AT TIME ZONE 'UTC'",
  });

  pgm.alterColumn("users", "updated_at", {
    type: "timestamptz",
    using: "updated_at AT TIME ZONE 'UTC'",
  });

  pgm.addColumn("users", {
    email_verified_at: {
      type: "timestamptz",
      notNull: false,
    },
  });

  pgm.createTable("email_verification_tokens", {
    id: "id",
    user_id: {
      type: "uuid",
      notNull: true,
      unique: true,
      references: "users",
      onDelete: "CASCADE",
    },
    token_hash: {
      type: "text",
      notNull: true,
      unique: true,
    },
    expires_at: {
      type: "timestamptz",
      notNull: true,
    },
    created_at: "created_at",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("email_verification_tokens");

  pgm.dropColumn("users", "email_verified_at");

  pgm.alterColumn("users", "created_at", {
    type: "timestamp",
    using: "created_at AT TIME ZONE 'UTC'",
  });

  pgm.alterColumn("users", "updated_at", {
    type: "timestamp",
    using: "updated_at AT TIME ZONE 'UTC'",
  });
}
