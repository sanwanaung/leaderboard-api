import {
  type ColumnDefinitions,
  MigrationBuilder,
  PgLiteral,
} from "node-pg-migrate";

export const shorthands: ColumnDefinitions | undefined = {
  id: {
    type: "uuid",
    primaryKey: true,
    notNull: true,
    default: new PgLiteral("uuidv4()"),
  },
  created_at: {
    type: "timestamp",
    notNull: true,
    default: new PgLiteral("current_timestamp"),
  },
  updated_at: {
    type: "timestamp",
    notNull: true,
    default: new PgLiteral("current_timestamp"),
  },
};

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("users", {
    id: "id",
    name: {
      type: "varchar(254)",
      notNull: true,
    },
    username: {
      type: "varchar(254)",
      notNull: true,
      unique: true,
    },
    email: {
      type: "varchar(254)",
      notNull: true,
      unique: true,
    },
    password_hash: {
      type: "text",
      notNull: true,
    },
    created_at: "created_at",
    updated_at: "updated_at",
  });
  pgm.createFunction(
    "update_updated_at",
    [],
    {
      returns: "trigger",
      language: "plpgsql",
      replace: true,
    },
    `
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
  `,
  );
  pgm.createTrigger("users", "users_updated_at", {
    when: "BEFORE",
    operation: "UPDATE",
    level: "ROW",
    function: "update_updated_at",
  });
  pgm.createIndex("users", ["email", "username"]);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("users");
  pgm.dropFunction("update_updated_at", [], { ifExists: true });
}
