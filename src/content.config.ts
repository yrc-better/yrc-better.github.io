import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { papersSchema, postsSchema } from "./shared/article.ts";

const ENTRY_PATTERN = "*/index.md";

const papers = defineCollection({
  loader: glob({ pattern: ENTRY_PATTERN, base: "./src/content/papers" }),
  schema: papersSchema,
});

const posts = defineCollection({
  loader: glob({ pattern: ENTRY_PATTERN, base: "./src/content/posts" }),
  schema: postsSchema,
});

const projects = defineCollection({
  loader: glob({ pattern: ENTRY_PATTERN, base: "./src/content/projects" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(10),
    date: z.coerce.date(),
    kind: z.string().min(1),
    status: z.enum(["live", "building", "archived"]),
    href: z.string().regex(/^(https:\/\/\S+|[a-z0-9-]+(\/[a-z0-9-]+)*\/)$/, {
      message: "href must be https://… or a site-relative path like 'projects/band-simulator/'",
    }),
    cta: z.string().min(1),
    stack: z.array(z.string()).default([]),
  }),
});

export const collections = { papers, posts, projects };
