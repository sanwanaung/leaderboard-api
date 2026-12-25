import { pool } from "../../../libs/pg.ts";
import type { Game, Score } from "../../../types/leaderboard.type.ts";

export const findActiveGameById = async (game_id: string) => {
  const result = await pool.query<Pick<Game, "id">>(
    "SELECT id FROM games WHERE id = $1 AND is_active = TRUE",
    [game_id],
  );
  return result.rows[0];
};

export const createScore = async (
  user_id: string,
  game_id: string,
  score: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query<Score>(
      `INSERT INTO scores (user_id, game_id, score)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [user_id, game_id, score],
    );
    const newScore = result.rows[0];
    if (!newScore) {
      throw new Error("Score submission was not returned by PostgreSQL.");
    }

    await client.query(
      `INSERT INTO user_game_scores
         (user_id, game_id, total_score, best_score, latest_score, latest_score_at)
       VALUES ($1, $2, $3, $3, $3, $4)
       ON CONFLICT (user_id, game_id)
       DO UPDATE SET
         total_score = user_game_scores.total_score + EXCLUDED.total_score,
         best_score = GREATEST(user_game_scores.best_score, EXCLUDED.best_score),
         latest_score = CASE
           WHEN user_game_scores.latest_score_at IS NULL
             OR EXCLUDED.latest_score_at > user_game_scores.latest_score_at
           THEN EXCLUDED.latest_score
           ELSE user_game_scores.latest_score
         END,
         latest_score_at = CASE
           WHEN user_game_scores.latest_score_at IS NULL
             OR EXCLUDED.latest_score_at > user_game_scores.latest_score_at
           THEN EXCLUDED.latest_score_at
           ELSE user_game_scores.latest_score_at
         END`,
      [user_id, game_id, score, newScore.created_at],
    );

    await client.query("COMMIT");
    return newScore;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
