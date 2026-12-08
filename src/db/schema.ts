import { relations } from 'drizzle-orm';
import { boolean, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('member'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const visitSubmissions = pgTable('visit_submissions', {
  id: serial('id').primaryKey(),
  submissionCode: text('submission_code').notNull().unique(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  preferredService: text('preferred_service').notNull(),
  guests: text('guests').notNull().default('1'),
  bringingChildren: boolean('bringing_children').notNull().default(false),
  prayerNote: text('prayer_note').notNull().default(''),
  submittedAt: text('submitted_at').notNull(),
  createdByUid: text('created_by_uid').references(() => users.uid, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  visitSubmissions: many(visitSubmissions),
}));

export const visitSubmissionsRelations = relations(visitSubmissions, ({ one }) => ({
  submittedBy: one(users, {
    fields: [visitSubmissions.createdByUid],
    references: [users.uid],
  }),
}));

export type UserRow = typeof users.$inferSelect;
export type VisitSubmissionRow = typeof visitSubmissions.$inferSelect;
