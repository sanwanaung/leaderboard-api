import * as z from "zod";

export const topPlayersReportSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z
    .object({
      start_date: z.iso.datetime({ offset: true }),
      end_date: z.iso.datetime({ offset: true }),
      page: z.coerce.number().int().min(1).optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
    })
    .refine(
      (query) => Date.parse(query.start_date) < Date.parse(query.end_date),
      {
        path: ["end_date"],
        error: "End date must be later than start date.",
      },
    ),
});

export type TopPlayersReportSchema = z.infer<typeof topPlayersReportSchema>;
