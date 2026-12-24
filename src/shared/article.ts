import { z } from "astro/zod";

const tags = z.array(z.string().min(1)).max(8).default([]);

export const papersSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(20),
  date: z.coerce.date(),
  tags,
  affiliations: z.string().optional(),
  code: z.url().optional(),
  paper: z.url().optional(),
});

export const postsSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(10),
  date: z.coerce.date(),
  category: z.enum(["life", "notes"]),
  tags,
});
