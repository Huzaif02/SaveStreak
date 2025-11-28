import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - Store user profile data
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Expense categories enum
export const expenseCategories = [
  "food",
  "transport",
  "entertainment",
  "shopping",
  "bills",
  "health",
  "education",
  "savings",
  "other"
] as const;

export type ExpenseCategory = typeof expenseCategories[number];

// Transactions table for tracking expenses
export const transactions = pgTable("transactions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(),
  note: text("note").notNull(),
  type: text("type").notNull(), // 'expense' or 'income'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Piggy bank for savings tracking
export const piggyBank = pgTable("piggy_bank", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id).unique(),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("0").notNull(),
  totalDeposited: decimal("total_deposited", { precision: 10, scale: 2 }).default("0").notNull(),
  rewardsEarned: decimal("rewards_earned", { precision: 10, scale: 2 }).default("0").notNull(),
  lastDepositDate: timestamp("last_deposit_date"),
});

export const insertPiggyBankSchema = createInsertSchema(piggyBank).omit({
  id: true,
});

export type InsertPiggyBank = z.infer<typeof insertPiggyBankSchema>;
export type PiggyBank = typeof piggyBank.$inferSelect;

// Piggy bank deposits history
export const piggyDeposits = pgTable("piggy_deposits", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPiggyDepositSchema = createInsertSchema(piggyDeposits).omit({
  id: true,
  createdAt: true,
});

export type InsertPiggyDeposit = z.infer<typeof insertPiggyDepositSchema>;
export type PiggyDeposit = typeof piggyDeposits.$inferSelect;

// Achievement definitions
export const achievementTypes = [
  "first_save",
  "streak_3",
  "streak_7",
  "streak_30",
  "saved_100",
  "saved_500",
  "saved_1000",
  "budget_master",
  "consistent_saver"
] as const;

export type AchievementType = typeof achievementTypes[number];

// User achievements
export const userAchievements = pgTable("user_achievements", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  achievementType: text("achievement_type").notNull(),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
});

export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;

// AI Analysis cache
export const aiAnalysis = pgTable("ai_analysis", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  analysis: text("analysis").notNull(),
  recommendations: text("recommendations").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAiAnalysisSchema = createInsertSchema(aiAnalysis).omit({
  id: true,
  createdAt: true,
});

export type InsertAiAnalysis = z.infer<typeof insertAiAnalysisSchema>;
export type AiAnalysis = typeof aiAnalysis.$inferSelect;

// UPI Payments (temporarily disabled for migration)
// export const upiPayments = pgTable("upi_payments", {
//   id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
//   userId: integer("user_id").notNull().references(() => users.id),
//   receiverUpi: text("receiver_upi").notNull(),
//   amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
//   note: text("note").notNull(),
//   createdAt: timestamp("created_at").defaultNow().notNull(),
// });

// export const insertUpiPaymentSchema = createInsertSchema(upiPayments).omit({
//   id: true,
//   createdAt: true,
// });

// export type InsertUpiPayment = z.infer<typeof insertUpiPaymentSchema>;
// export type UpiPayment = typeof upiPayments.$inferSelect;

// UPI IDs table - Store user's registered UPI IDs (temporarily disabled for migration)
// export const upiIds = pgTable("upi_ids", {
//   id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
//   userId: integer("user_id").notNull().references(() => users.id),
//   upiId: text("upi_id").notNull().unique(),
//   isDefault: boolean("is_default").default(false).notNull(),
//   createdAt: timestamp("created_at").defaultNow().notNull(),
// });

// export const insertUpiIdSchema = createInsertSchema(upiIds).omit({
//   id: true,
//   createdAt: true,
// });

// export type InsertUpiId = z.infer<typeof insertUpiIdSchema>;
// export type UpiId = typeof upiIds.$inferSelect;

// User Balance table - Store user's account balance for transactions
export const userBalance = pgTable("user_balance", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id).unique(),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("10000").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserBalanceSchema = createInsertSchema(userBalance).omit({
  id: true,
  updatedAt: true,
});

export type InsertUserBalance = z.infer<typeof insertUserBalanceSchema>;
export type UserBalance = typeof userBalance.$inferSelect;
