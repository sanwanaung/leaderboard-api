import * as z from "zod";

export const createScoreSchema = z.object({
  body: z.object({
    game_id: z.uuid("Game ID must be a valid UUID."),
    score: z
      .number()
      .int("Score must be an integer.")
      .nonnegative("Score must be nonnegative.")
      .max(2_147_483_647, "Score exceeds the supported maximum."),
  }),
  params: z.object({}),
  query: z.object({}),
});

export type CreateScoreSchema = z.infer<typeof createScoreSchema>;
