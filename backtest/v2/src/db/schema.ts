import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  jsonb,
  boolean,
  doublePrecision,
  index,
} from "drizzle-orm/pg-core";

/**
 * Alpha definitions. Each alpha has a name and many immutable versions.
 * The current formula is stored on the alpha for convenience; every
 * save creates a new row in alpha_versions (never overwritten).
 */
export const alphas = pgTable("alphas", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").default(""),
  currentVersion: integer("current_version").notNull().default(1),
  formula: text("formula").notNull(),
  tags: jsonb("tags").$type<string[]>().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const alphaVersions = pgTable(
  "alpha_versions",
  {
    id: serial("id").primaryKey(),
    alphaId: integer("alpha_id")
      .notNull()
      .references(() => alphas.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    formula: text("formula").notNull(),
    note: text("note").default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("alpha_versions_alpha_idx").on(t.alphaId)],
);

/**
 * Registered market datasets. `source` is either "sample" (synthetic,
 * generated deterministically) or a file path relative to data/market.
 */
export const datasets = pgTable("datasets", {
  id: text("id").primaryKey(), // slug
  name: text("name").notNull(),
  source: text("source").notNull(),
  format: text("format").notNull(), // csv | parquet | sample
  startDate: text("start_date"),
  endDate: text("end_date"),
  numSecurities: integer("num_securities"),
  numDates: integer("num_dates"),
  fields: jsonb("fields").$type<string[]>().default([]),
  /** Source/coverage/license caveats from the local dataset manifest. */
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Every backtest run is persisted as an immutable experiment row.
 */
export const experiments = pgTable(
  "experiments",
  {
    id: serial("id").primaryKey(),
    experimentUid: text("experiment_uid").notNull().unique(),
    alphaId: integer("alpha_id").references(() => alphas.id, { onDelete: "set null" }),
    alphaName: text("alpha_name").notNull(),
    formula: text("formula").notNull(),
    formulaVersion: integer("formula_version"),
    datasetId: text("dataset_id").notNull(),
    startDate: text("start_date"),
    endDate: text("end_date"),
    config: jsonb("config").$type<Record<string, unknown>>().notNull(),
    metrics: jsonb("metrics").$type<Record<string, number | null>>(),
    // full backtest payload (series + diagnostics) for the dashboard
    result: jsonb("result").$type<Record<string, unknown>>(),
    // compact daily series used for comparison / correlation
    dailyNetReturns: jsonb("daily_net_returns").$type<number[]>(),
    dates: jsonb("dates").$type<string[]>(),
    status: text("status").notNull().default("pending"), // pending | success | failed
    error: text("error"),
    durationMs: integer("duration_ms"),
    ir: doublePrecision("ir"),
    irOverSqrtTvr: doublePrecision("ir_over_sqrt_tvr"),
    maxDrawdown: doublePrecision("max_drawdown"),
    sharpe: doublePrecision("sharpe"),
    turnover: doublePrecision("turnover"),
    netAnnualizedReturn: doublePrecision("net_annualized_return"),
    archived: boolean("archived").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("experiments_alpha_idx").on(t.alphaId), index("experiments_created_idx").on(t.createdAt)],
);

export type Alpha = typeof alphas.$inferSelect;
export type AlphaVersion = typeof alphaVersions.$inferSelect;
export type Dataset = typeof datasets.$inferSelect;
export type Experiment = typeof experiments.$inferSelect;
