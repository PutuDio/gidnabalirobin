import { check, date, pgTable, serial, smallint, text, timestamp, unique } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const bookedDates = pgTable('booked_dates', {
  id: serial('id').primaryKey(),
  date: date('date').notNull(),
  tourSlug: text('tour_slug'),
  status: text('status').notNull().default('booked'),
  note: text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  dateTourUnique: unique('booked_dates_date_tour_unique').on(table.date, table.tourSlug),
  statusCheck: check('booked_dates_status_check', sql`${table.status} in ('booked', 'blocked', 'available')`),
}));

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  country: text('country'),
  rating: smallint('rating').notNull(),
  message: text('message').notNull(),
  language: text('language').notNull().default('en'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
