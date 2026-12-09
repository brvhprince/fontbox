import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex
} from "drizzle-orm/pg-core";

import type { ProjectRole } from "../lib/constants";

export { PROJECT_ROLES, type ProjectRole } from "../lib/constants";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt()
});

export const sessions = pgTable(
  "sessions",
  {
    /** sha256 of the cookie token — the raw token never touches the DB */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt()
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const categories = pgTable(
  "categories",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull().default("clay"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt()
  },
  (t) => [uniqueIndex("categories_user_name_idx").on(t.userId, sql`lower(${t.name})`)]
);

export const families = pgTable(
  "families",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
    designer: text("designer"),
    foundry: text("foundry"),
    description: text("description"),
    license: text("license"),
    licenseUrl: text("license_url"),
    designerUrl: text("designer_url"),
    vendorUrl: text("vendor_url"),
    copyright: text("copyright"),
    /** Where the user got it from (Google Fonts page, Dafont, a client's drive…) */
    sourceUrl: text("source_url"),
    notes: text("notes"),
    favorite: boolean("favorite").notNull().default(false),
    lastViewedAt: timestamp("last_viewed_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt()
  },
  (t) => [uniqueIndex("families_user_name_idx").on(t.userId, sql`lower(${t.name})`)]
);

export type VariationAxis = { tag: string; name: string; min: number; max: number; default: number };

export const fontFiles = pgTable(
  "font_files",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    familyId: text("family_id")
      .notNull()
      .references(() => families.id, { onDelete: "cascade" }),
    style: text("style").notNull(),
    fullName: text("full_name"),
    postscriptName: text("postscript_name"),
    weight: integer("weight").notNull().default(400),
    italic: boolean("italic").notNull().default(false),
    format: text("format").notNull(),
    mimeType: text("mime_type").notNull(),
    originalName: text("original_name").notNull(),
    size: integer("size").notNull(),
    sha256: text("sha256").notNull(),
    storageKey: text("storage_key").notNull(),
    version: text("version"),
    glyphCount: integer("glyph_count").notNull().default(0),
    charCount: integer("char_count").notNull().default(0),
    axes: jsonb("axes").$type<VariationAxis[]>().notNull().default([]),
    createdAt: createdAt()
  },
  (t) => [
    uniqueIndex("font_files_user_sha_idx").on(t.userId, t.sha256),
    index("font_files_family_idx").on(t.familyId)
  ]
);

export const tags = pgTable(
  "tags",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: createdAt()
  },
  (t) => [uniqueIndex("tags_user_name_idx").on(t.userId, sql`lower(${t.name})`)]
);

export const familyTags = pgTable(
  "family_tags",
  {
    familyId: text("family_id")
      .notNull()
      .references(() => families.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" })
  },
  (t) => [primaryKey({ columns: [t.familyId, t.tagId] })]
);

export const projects = pgTable("projects", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  client: text("client"),
  description: text("description"),
  year: integer("year"),
  color: text("color").notNull().default("clay"),
  /** Sample copy shown on the project board, e.g. the client's tagline */
  sampleText: text("sample_text"),
  createdAt: createdAt(),
  updatedAt: updatedAt()
});


export const projectFamilies = pgTable(
  "project_families",
  {
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    familyId: text("family_id")
      .notNull()
      .references(() => families.id, { onDelete: "cascade" }),
    role: text("role").$type<ProjectRole>().notNull().default("Other"),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [primaryKey({ columns: [t.projectId, t.familyId] })]
);

/* ---------- relations (for db.query.*) ---------- */

export const familiesRelations = relations(families, ({ one, many }) => ({
  category: one(categories, { fields: [families.categoryId], references: [categories.id] }),
  files: many(fontFiles),
  tags: many(familyTags),
  projects: many(projectFamilies)
}));

export const fontFilesRelations = relations(fontFiles, ({ one }) => ({
  family: one(families, { fields: [fontFiles.familyId], references: [families.id] })
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  families: many(families)
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  families: many(familyTags)
}));

export const familyTagsRelations = relations(familyTags, ({ one }) => ({
  family: one(families, { fields: [familyTags.familyId], references: [families.id] }),
  tag: one(tags, { fields: [familyTags.tagId], references: [tags.id] })
}));

export const projectsRelations = relations(projects, ({ many }) => ({
  families: many(projectFamilies)
}));

export const projectFamiliesRelations = relations(projectFamilies, ({ one }) => ({
  project: one(projects, { fields: [projectFamilies.projectId], references: [projects.id] }),
  family: one(families, { fields: [projectFamilies.familyId], references: [families.id] })
}));

export type User = typeof users.$inferSelect;
export type Family = typeof families.$inferSelect;
export type FontFile = typeof fontFiles.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Tag = typeof tags.$inferSelect;
export type Project = typeof projects.$inferSelect;
