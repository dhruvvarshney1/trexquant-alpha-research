import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Catalog of T-RexSim data descriptors (the "variable universe" an alpha can
 * reference). Seeded from the descriptor sheet supplied by the user.
 */
export const dataVariables = pgTable("data_variables", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  dataset: text("dataset").notNull(),
  description: text("description").notNull().default(""),
  dimension: text("dimension").notNull().default("2D"),
  valueType: text("value_type").notNull().default("single"),
  category: text("category").notNull().default("Technical"),
  adjustment: text("adjustment").notNull().default("—"),
  covered: boolean("covered").notNull().default(true),
  observations: integer("observations"),
  periodicity: doublePrecision("periodicity"),
  median: doublePrecision("median"),
  minValue: doublePrecision("min_value"),
  maxValue: doublePrecision("max_value"),
  label: text("label").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A saved alpha: expression + simulation config + bookkeeping. */
export const alphas = pgTable("alphas", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  expression: text("expression").notNull(),
  notes: text("notes").notNull().default(""),
  hypothesis: text("hypothesis").notNull().default(""),
  tags: text("tags").notNull().default(""),
  status: text("status").notNull().default("draft"),
  favorite: boolean("favorite").notNull().default(false),
  config: jsonb("config").notNull(),
  /** statistics reported by the production T-RexSim for this alpha, kept for side-by-side comparison */
  reference: jsonb("reference"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One execution of an alpha expression against the simulated vector panel. */
export const backtestRuns = pgTable("backtest_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  alphaId: uuid("alpha_id").references(() => alphas.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("untitled"),
  expression: text("expression").notNull(),
  config: jsonb("config").notNull(),
  metrics: jsonb("metrics").notNull(),
  curves: jsonb("curves").notNull(),
  quantileReturns: jsonb("quantile_returns").notNull(),
  icSeries: jsonb("ic_series").notNull(),
  monthlyReturns: jsonb("monthly_returns").notNull(),
  positions: jsonb("positions").notNull(),
  variablesUsed: jsonb("variables_used").notNull(),
  status: text("status").notNull().default("ok"),
  error: text("error"),
  durationMs: integer("duration_ms").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DataVariableRow = typeof dataVariables.$inferSelect;
export type AlphaRow = typeof alphas.$inferSelect;
export type BacktestRunRow = typeof backtestRuns.$inferSelect;
