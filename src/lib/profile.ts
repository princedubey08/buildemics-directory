import { z } from "zod";

export const gradeLevels = ["6", "7", "8", "9", "10", "11", "12", "Undergraduate", "Other"] as const;
export const gradeLevelSchema = z.enum(gradeLevels);

const optionalText = (max: number) => z.string().trim().max(max).nullable();
const url = z.url({ protocol: /^https?$/ }).max(2048);
const tags = z.array(z.string().trim().min(1).max(80)).max(30);
export const projectsSchema = z.array(z.object({
  title: optionalText(160), link: url.nullable(), description: optionalText(1500),
}).refine(p => p.title || p.link || p.description, "Enter a project title, link or description.")).max(20);

export const cardSchema = z.object({
  name: optionalText(120), school: optionalText(180), grade: optionalText(60),
  gradeLevel: gradeLevelSchema.default("Other"),
  headline: optionalText(240), about: optionalText(3000),
  skills: tags.nullable().transform(value => value ?? []),
  subjects: tags.nullable().transform(value => value ?? []),
  projects: projectsSchema.nullable().transform(value => value ?? []),
  links: z.array(url).max(20).nullable().transform(value => value ?? []),
}).strict();

export const generatedProfileSchema = z.discriminatedUnion("isResume", [
  z.object({ isResume: z.literal(false) }),
  cardSchema.extend({ isResume: z.literal(true), gradeLevel: gradeLevelSchema }),
]);

export type Card = z.output<typeof cardSchema>;
export type Project = Card["projects"][number];
export const privacySchema = z.object({ hideSchool: z.boolean(), hideEmail: z.boolean() });
export type Privacy = z.infer<typeof privacySchema>;
export const maxPdfBytes = 4_000_000;
