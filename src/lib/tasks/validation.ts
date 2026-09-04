import { z } from "zod";
import { TASK_CATEGORIES, TASK_SORTS } from "./constants";

export const taskQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(TASK_CATEGORIES).optional(),
  sort: z.enum(TASK_SORTS).default("trending"),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export type TaskQuery = z.infer<typeof taskQuerySchema>;

export const interactionSchema = z.object({
  type: z.enum(["LIKE", "SAVE", "SUBSCRIBE"]),
});
