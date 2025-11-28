import {
  type Transaction,
  type InsertTransaction,
  type PiggyBank,
  type InsertPiggyBank,
  type PiggyDeposit,
  type InsertPiggyDeposit,
  type UserAchievement,
  type InsertUserAchievement,
  type AiAnalysis,
  type InsertAiAnalysis,
  type UpiPayment,
  type InsertUpiPayment,
  type UpiId,
  type InsertUpiId,
  type UserBalance,
  type InsertUserBalance,
  transactions,
  piggyBank,
  piggyDeposits,
  userAchievements,
  aiAnalysis,
  upiPayments,
  upiIds,
  userBalance,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: session.Store;
  
  // Transactions
  getTransactions(): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Piggy Bank
  getPiggyBank(): Promise<PiggyBank | undefined>;
  createPiggyBank(data: InsertPiggyBank): Promise<PiggyBank>;
  updatePiggyBankBalance(amount: string, rewards: string): Promise<void>;

  // Piggy Deposits
  getPiggyDeposits(): Promise<PiggyDeposit[]>;
  createPiggyDeposit(deposit: InsertPiggyDeposit): Promise<PiggyDeposit>;

  // Achievements
  getUserAchievements(): Promise<UserAchievement[]>;
  hasAchievement(achievementType: string): Promise<boolean>;
  createAchievement(achievement: InsertUserAchievement): Promise<UserAchievement>;

  // AI Analysis
  getLatestAiAnalysis(): Promise<AiAnalysis | undefined>;
  createAiAnalysis(analysis: InsertAiAnalysis): Promise<AiAnalysis>;

  // UPI Payments
  getUpiPayments(): Promise<UpiPayment[]>;
  createUpiPayment(payment: InsertUpiPayment): Promise<UpiPayment>;

  // UPI IDs
  getUserUpiIds(): Promise<UpiId[]>;
  createUpiId(upiId: InsertUpiId): Promise<UpiId>;
  deleteUpiId(id: number): Promise<void>;
  setDefaultUpiId(upiIdId: number): Promise<void>;
  checkUpiIdExists(upiId: string): Promise<boolean>;

  // User Balance
  getUserBalance(): Promise<UserBalance | undefined>;
  createUserBalance(data: InsertUserBalance): Promise<UserBalance>;
  updateUserBalance(amount: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    return db.select()
      .from(transactions)
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  // Piggy Bank
  async getPiggyBank(): Promise<PiggyBank | undefined> {
    const [pb] = await db.select().from(piggyBank).limit(1);
    return pb;
  }

  async createPiggyBank(data: InsertPiggyBank): Promise<PiggyBank> {
    const [pb] = await db.insert(piggyBank).values(data).returning();
    return pb;
  }

  async updatePiggyBankBalance(amount: string, rewards: string): Promise<void> {
    await db.update(piggyBank)
      .set({
        balance: sql`${piggyBank.balance}::numeric + ${amount}::numeric`,
        totalDeposited: sql`${piggyBank.totalDeposited}::numeric + ${amount}::numeric`,
        rewardsEarned: sql`${piggyBank.rewardsEarned}::numeric + ${rewards}::numeric`,
        lastDepositDate: new Date(),
      });
  }

  // Piggy Deposits
  async getPiggyDeposits(): Promise<PiggyDeposit[]> {
    return db.select()
      .from(piggyDeposits)
      .orderBy(desc(piggyDeposits.createdAt));
  }

  async createPiggyDeposit(deposit: InsertPiggyDeposit): Promise<PiggyDeposit> {
    const [newDeposit] = await db.insert(piggyDeposits).values(deposit).returning();
    return newDeposit;
  }

  // Achievements
  async getUserAchievements(): Promise<UserAchievement[]> {
    return db.select()
      .from(userAchievements)
      .orderBy(desc(userAchievements.earnedAt));
  }

  async hasAchievement(achievementType: string): Promise<boolean> {
    const [achievement] = await db.select()
      .from(userAchievements)
      .where(eq(userAchievements.achievementType, achievementType));
    return !!achievement;
  }

  async createAchievement(achievement: InsertUserAchievement): Promise<UserAchievement> {
    const [newAchievement] = await db.insert(userAchievements).values(achievement).returning();
    return newAchievement;
  }

  // AI Analysis
  async getLatestAiAnalysis(): Promise<AiAnalysis | undefined> {
    const [analysis] = await db.select()
      .from(aiAnalysis)
      .orderBy(desc(aiAnalysis.createdAt))
      .limit(1);
    return analysis;
  }

  async createAiAnalysis(analysis: InsertAiAnalysis): Promise<AiAnalysis> {
    const [newAnalysis] = await db.insert(aiAnalysis).values(analysis).returning();
    return newAnalysis;
  }

  // UPI Payments
  async getUpiPayments(): Promise<UpiPayment[]> {
    return await db.select().from(upiPayments).orderBy(desc(upiPayments.createdAt));
  }

  async createUpiPayment(payment: InsertUpiPayment): Promise<UpiPayment> {
    const [upiPayment] = await db.insert(upiPayments).values(payment).returning();
    return upiPayment;
  }

  // UPI IDs
  async getUserUpiIds(): Promise<UpiId[]> {
    return db.select().from(upiIds).orderBy(desc(upiIds.createdAt));
  }

  async createUpiId(upiId: InsertUpiId): Promise<UpiId> {
    const [newUpiId] = await db.insert(upiIds).values(upiId).returning();
    return newUpiId;
  }

  async deleteUpiId(id: number): Promise<void> {
    await db.delete(upiIds).where(eq(upiIds.id, id));
  }

  async setDefaultUpiId(upiIdId: number): Promise<void> {
    await db.update(upiIds).set({ isDefault: false });
    await db.update(upiIds).set({ isDefault: true }).where(eq(upiIds.id, upiIdId));
  }

  async checkUpiIdExists(upiId: string): Promise<boolean> {
    const [result] = await db.select().from(upiIds).where(eq(upiIds.upiId, upiId));
    return !!result;
  }

  // User Balance
  async getUserBalance(): Promise<UserBalance | undefined> {
    const [balance] = await db.select().from(userBalance).limit(1);
    return balance;
  }

  async createUserBalance(data: InsertUserBalance): Promise<UserBalance> {
    const [balance] = await db.insert(userBalance).values(data).returning();
    return balance;
  }

  async updateUserBalance(amount: string): Promise<void> {
    await db.update(userBalance)
      .set({ balance: sql`${userBalance.balance}::numeric + ${amount}::numeric`, updatedAt: new Date() });
  }
}

export const storage = new DatabaseStorage();
