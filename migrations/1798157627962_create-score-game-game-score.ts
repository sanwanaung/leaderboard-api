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
  pgm.createTable("games", {
    id: "id",
    name: {
      type: "varchar(100)",
      notNull: true,
      unique: true,
    },
    description: {
      type: "text",
      notNull: false,
    },
    is_active: {
      type: "boolean",
      notNull: true,
      default: true,
    },
    created_at: "created_at",
  });

  pgm.createTable("scores", {
    id: "id",
    user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    game_id: {
      type: "uuid",
      notNull: true,
      references: "games",
      onDelete: "CASCADE",
    },
    score: {
      type: "integer",
      notNull: true,
    },
    created_at: "created_at",
  });

  pgm.createTable("user_game_scores", {
    id: "id",
    user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    game_id: {
      type: "uuid",
      notNull: true,
      references: "games",
      onDelete: "CASCADE",
    },
    total_score: {
      type: "bigint",
      notNull: true,
      default: 0,
    },
    best_score: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    latest_score: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    created_at: "created_at",
  });

  pgm.addConstraint("user_game_scores", "user_game_scores_user_game_unique", {
    unique: ["user_id", "game_id"],
  });

  pgm.addConstraint("scores", "scores_score_nonnegative", {
    check: "score >= 0",
  });

  pgm.createIndex("games", "LOWER(name)", {
    name: "games_name_lower_unique",
    unique: true,
  });
  pgm.createIndex("scores", ["user_id", "created_at"]);
  pgm.createIndex("scores", ["game_id", "created_at"]);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("user_game_scores");
  pgm.dropTable("scores");
  pgm.dropTable("games");
}
