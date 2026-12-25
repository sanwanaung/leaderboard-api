import * as z from "zod";

export const createGameSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, { error: "Name is required!" }),
    description: z.string().trim().optional(),
    is_active: z.boolean(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export type CreateGameSchema = z.infer<typeof createGameSchema>;

export const editGame = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(1, { error: "Name cann't be empty." })
        .optional(),
      description: z.string().trim().optional().nullable(),
      is_active: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      error: "At least one field must be provided to update.",
    }),
  params: z.object({
    id: z.string().trim().min(1, { error: "Game ID is required." }),
  }),
  query: z.object({}),
});

export type EditGameSchema = z.infer<typeof editGame>;

export const deleteGame = z.object({
  body: z.object({}),
  params: z.object({
    id: z.string().trim().min(1, { error: "Game ID is required." }),
  }),
  query: z.object({}),
});

export type DeleteGameSchema = z.infer<typeof deleteGame>;
