import * as z from "zod";

export const globalLeaderboardSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

export type GlobalLeaderboardSchema = z.infer<typeof globalLeaderboardSchema>;

export const gameLeaderboardSchema = z.object({
  body: z.object({}),
  params: z.object({
    gameId: z.uuid("Game ID must be a valid UUID."),
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

export type GameLeaderboardSchema = z.infer<typeof gameLeaderboardSchema>;

export const myGlobalLeaderboardSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({}),
});

export const myGameLeaderboardSchema = z.object({
  body: z.object({}),
  params: z.object({
    gameId: z.uuid("Game ID must be a valid UUID."),
  }),
  query: z.object({}),
});

export type MyGameLeaderboardSchema = z.infer<typeof myGameLeaderboardSchema>;
