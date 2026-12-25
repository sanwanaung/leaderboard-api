import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn("user_game_scores", {
    latest_score_at: {
      type: "timestamptz",
      notNull: false,
    },
  });

  pgm.sql(`
    UPDATE user_game_scores AS aggregate
    SET latest_score = (
          SELECT scores.score
          FROM scores
          WHERE scores.user_id = aggregate.user_id
            AND scores.game_id = aggregate.game_id
          ORDER BY scores.created_at DESC, scores.id DESC
          LIMIT 1
        ),
        latest_score_at = (
          SELECT scores.created_at
          FROM scores
          WHERE scores.user_id = aggregate.user_id
            AND scores.game_id = aggregate.game_id
          ORDER BY scores.created_at DESC, scores.id DESC
          LIMIT 1
        )
    WHERE EXISTS (
      SELECT 1
      FROM scores
      WHERE scores.user_id = aggregate.user_id
        AND scores.game_id = aggregate.game_id
    );
  `);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn("user_game_scores", "latest_score_at");
}
