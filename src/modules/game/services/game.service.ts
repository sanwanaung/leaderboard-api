import { pool } from "../../../libs/pg.ts";
import type { Game } from "../../../types/leaderboard.type.ts";

export const findGameByName = async (name: string) => {
  const query = `
        SELECT * 
        FROM games
        WHERE LOWER(name) = LOWER($1)
        LIMIT 1;
    `;
  const values = [name];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const findGameById = async (id: string) => {
  const query = `
        SELECT * 
        FROM games
        WHERE id = $1
        LIMIT 1;
    `;
  const values = [id];
  const result = await pool.query<Game>(query, values);
  return result.rows[0];
};

export const createGame = async (
  name: string,
  description: string | undefined,
  is_active: boolean,
) => {
  const query = `
        INSERT INTO games
        (name, description, is_active) 
        VALUES ($1,$2,$3) 
        RETURNING *;
    `;
  const values = [name, description ?? null, is_active];
  const result = await pool.query<Game>(query, values);
  return result.rows[0];
};

export const editGameById = async (
  name: string,
  description: string | null,
  is_active: boolean,
  id: string,
) => {
  const query = `
        UPDATE games
        SET name = $1, description = $2, is_active = $3
        WHERE id = $4
        RETURNING *;
    `;
  const values = [name, description, is_active, id];
  const result = await pool.query<Game>(query, values);
  return result.rows[0];
};

export const deleteGameById = async (id: string) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const scores = await client.query<{ user_id: string }>(
      "SELECT user_id FROM user_game_scores WHERE game_id = $1",
      [id],
    );
    const result = await client.query<Game>(
      "DELETE FROM games WHERE id = $1 RETURNING *",
      [id],
    );

    await client.query("COMMIT");
    return { game: result.rows[0], user_ids: scores.rows.map((row) => row.user_id) };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
