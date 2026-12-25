import { pool } from "../../../libs/pg.ts";
import { redisClient } from "../../../libs/redis.ts";
import { AppError } from "../../../utils/app-error.ts";
import type { UserGameScore } from "../../../types/leaderboard.type.ts";

const GLOBAL_LEADERBOARD_KEY = "leaderboard:global";

const getSafeRedisScore = (score: string | number) => {
  const numericScore = typeof score === "number" ? score : Number(score);
  if (!Number.isSafeInteger(numericScore)) {
    throw new Error("Leaderboard scores must be safe integers for Redis.");
  }
  return numericScore;
};

const getRankedLeaderboard = async (key: string) => {
  const redisEntries = await redisClient.zRangeWithScores(key, 0, -1, {
    REV: true,
  });

  if (redisEntries.length === 0) {
    return [];
  }

  const userIds = redisEntries.map((entry) => entry.value);
  const result = await pool.query<{ user_id: string; username: string }>(
    "SELECT id AS user_id, username FROM users WHERE id = ANY($1::uuid[])",
    [userIds],
  );

  const usernames = new Map(
    result.rows.map((user) => [user.user_id, user.username]),
  );

  const rankedEntries = redisEntries.map((entry) => {
    const username = usernames.get(entry.value);
    if (!username) {
      throw new AppError("INTERNAL", "Leaderboard user data is out of sync.", false);
    }

    return {
      user_id: entry.value,
      username,
      score: entry.score,
    };
  });

  rankedEntries.sort(
    (first, second) =>
      second.score - first.score ||
      first.username.localeCompare(second.username) ||
      first.user_id.localeCompare(second.user_id),
  );

  let rank = 0;
  let previousScore: number | undefined;
  const entries = rankedEntries.map((entry, index) => {
    if (entry.score !== previousScore) {
      rank = index + 1;
      previousScore = entry.score;
    }

    return { ...entry, rank };
  });

  return entries;
};

const getLeaderboard = async (key: string, page: number, limit: number) => {
  const entries = await getRankedLeaderboard(key);
  const startIndex = (page - 1) * limit;

  return {
    entries: entries.slice(startIndex, startIndex + limit),
    total: entries.length,
  };
};

export const getGlobalLeaderboard = (page: number, limit: number) => {
  return getLeaderboard(GLOBAL_LEADERBOARD_KEY, page, limit);
};

export const getGameLeaderboard = (
  game_id: string,
  page: number,
  limit: number,
) => {
  return getLeaderboard(`leaderboard:game:${game_id}`, page, limit);
};

export const getGlobalUserLeaderboard = async (user_id: string) => {
  const entries = await getRankedLeaderboard(GLOBAL_LEADERBOARD_KEY);
  return entries.find((entry) => entry.user_id === user_id);
};

export const getGameUserLeaderboard = async (
  game_id: string,
  user_id: string,
) => {
  const entries = await getRankedLeaderboard(`leaderboard:game:${game_id}`);
  return entries.find((entry) => entry.user_id === user_id);
};

export const syncUserLeaderboards = async (
  user_id: string,
  game_id: string,
) => {
  const gameScoreResult = await pool.query<Pick<UserGameScore, "best_score">>(
    `SELECT best_score
     FROM user_game_scores
     WHERE user_id = $1 AND game_id = $2`,
    [user_id, game_id],
  );

  const globalScoreResult = await pool.query<{ global_score: string | number }>(
    `SELECT COALESCE(SUM(best_score), 0) AS global_score
     FROM user_game_scores
     WHERE user_id = $1`,
    [user_id],
  );

  const gameBestScore = gameScoreResult.rows[0]?.best_score;
  if (gameBestScore === undefined) {
    throw new Error("User game score was not found after score submission.");
  }

  const globalScore = getSafeRedisScore(
    globalScoreResult.rows[0]?.global_score ?? 0,
  );

  await redisClient.zAdd(
    `leaderboard:game:${game_id}`,
    [{ score: gameBestScore, value: user_id }],
    { GT: true },
  );

  await redisClient.zAdd(
    GLOBAL_LEADERBOARD_KEY,
    [{ score: globalScore, value: user_id }],
    { GT: true },
  );
};

export const rebuildLeaderboardsFromPostgres = async () => {
  const leaderboardKeys = [GLOBAL_LEADERBOARD_KEY];

  for await (const keyPage of redisClient.scanIterator({
    MATCH: "leaderboard:game:*",
    COUNT: 100,
  })) {
    leaderboardKeys.push(...keyPage);
  }

  await redisClient.del(leaderboardKeys);

  const result = await pool.query<
    Pick<UserGameScore, "user_id" | "game_id" | "best_score">
  >("SELECT user_id, game_id, best_score FROM user_game_scores");

  const globalScores = new Map<string, number>();

  for (const userGameScore of result.rows) {
    await redisClient.zAdd(`leaderboard:game:${userGameScore.game_id}`, [
      { score: userGameScore.best_score, value: userGameScore.user_id },
    ]);

    const currentGlobalScore = globalScores.get(userGameScore.user_id) ?? 0;
    const nextGlobalScore = getSafeRedisScore(
      currentGlobalScore + userGameScore.best_score,
    );

    globalScores.set(userGameScore.user_id, nextGlobalScore);
  }

  for (const [user_id, global_score] of globalScores) {
    await redisClient.zAdd(GLOBAL_LEADERBOARD_KEY, [
      { score: global_score, value: user_id },
    ]);
  }
};

export const removeGameLeaderboard = async (
  game_id: string,
  user_ids: string[],
) => {
  await redisClient.del(`leaderboard:game:${game_id}`);

  for (const user_id of user_ids) {
    const result = await pool.query<{ global_score: string; aggregate_count: string }>(
      `SELECT COALESCE(SUM(best_score), 0) AS global_score,
              COUNT(*) AS aggregate_count
       FROM user_game_scores
       WHERE user_id = $1`,
      [user_id],
    );
    const globalScore = getSafeRedisScore(result.rows[0]?.global_score ?? "0");

    if (result.rows[0]?.aggregate_count === "0") {
      await redisClient.zRem(GLOBAL_LEADERBOARD_KEY, user_id);
    } else {
      await redisClient.zAdd(GLOBAL_LEADERBOARD_KEY, [
        { score: globalScore, value: user_id },
      ]);
    }
  }
};
