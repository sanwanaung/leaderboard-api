import { pool } from "../../../libs/pg.ts";

export const getTopPlayersReport = async (
  start_date: string,
  end_date: string,
  page: number,
  limit: number,
) => {
  const offset = (page - 1) * limit;
  const client = await pool.connect();

  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");

    const totalResult = await client.query<{ total: string }>(
      `SELECT COUNT(DISTINCT user_id) AS total
       FROM scores
       WHERE created_at >= $1 AND created_at < $2`,
      [start_date, end_date],
    );

    const result = await client.query<{
      user_id: string;
      username: string;
      total_score: string;
      rank: string;
    }>(
      `WITH player_scores AS (
         SELECT scores.user_id, users.username, SUM(scores.score) AS total_score
         FROM scores
         JOIN users ON users.id = scores.user_id
         WHERE scores.created_at >= $1 AND scores.created_at < $2
         GROUP BY scores.user_id, users.username
       ), ranked_players AS (
         SELECT
           RANK() OVER (ORDER BY total_score DESC) AS rank,
           user_id,
           username,
           total_score
         FROM player_scores
       )
       SELECT user_id, username, total_score, rank
       FROM ranked_players
       ORDER BY total_score DESC, username ASC
       LIMIT $3 OFFSET $4`,
      [start_date, end_date, limit, offset],
    );

    await client.query("COMMIT");

    const total = Number(totalResult.rows[0]?.total ?? 0);
    if (!Number.isSafeInteger(total)) {
      throw new Error("Report result count exceeds the supported safe integer range.");
    }

    return {
      entries: result.rows.map((entry) => {
        const total_score = Number(entry.total_score);
        const rank = Number(entry.rank);
        if (!Number.isSafeInteger(total_score) || !Number.isSafeInteger(rank)) {
          throw new Error("Report values exceed the supported safe integer range.");
        }

        return { ...entry, total_score, rank };
      }),
      total,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
