import {
  type User,
  type InsertUser,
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
  users,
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
  
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserScore(userId: number, scoreChange: number): Promise<void>;
  updateUserStreak(userId: number, streak: number): Promise<void>;
  updateUserLastActivity(userId: number): Promise<void>;

  // Transactions
  getTransactions(userId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Piggy Bank
  getPiggyBank(userId: number): Promise<PiggyBank | undefined>;
  createPiggyBank(data: InsertPiggyBank): Promise<PiggyBank>;
  updatePiggyBankBalance(userId: number, amount: string, rewards: string): Promise<void>;

  // Piggy Deposits
  getPiggyDeposits(userId: number): Promise<PiggyDeposit[]>;
  createPiggyDeposit(deposit: InsertPiggyDeposit): Promise<PiggyDeposit>;

  // Achievements
  getUserAchievements(userId: number): Promise<UserAchievement[]>;
  hasAchievement(userId: number, achievementType: string): Promise<boolean>;
  createAchievement(achievement: InsertUserAchievement): Promise<UserAchievement>;

  // AI Analysis
  getLatestAiAnalysis(userId: number): Promise<AiAnalysis | undefined>;
  createAiAnalysis(analysis: InsertAiAnalysis): Promise<AiAnalysis>;

  // Leaderboard
  getLeaderboard(): Promise<{ id: number; username: string; score: number; streak: number; rank: number }[]>;

  // UPI Payments
  getUpiPayments(userId: number): Promise<UpiPayment[]>;
  createUpiPayment(payment: InsertUpiPayment): Promise<UpiPayment>;

  // UPI IDs
  getUserUpiIds(userId: number): Promise<UpiId[]>;
  createUpiId(upiId: InsertUpiId): Promise<UpiId>;
  deleteUpiId(id: number): Promise<void>;
  setDefaultUpiId(userId: number, upiIdId: number): Promise<void>;
  checkUpiIdExists(upiId: string): Promise<boolean>;

  // User Balance
  getUserBalance(userId: number): Promise<UserBalance | undefined>;
  createUserBalance(data: InsertUserBalance): Promise<UserBalance>;
  updateUserBalance(userId: number, amount: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserScore(userId: number, scoreChange: number): Promise<void> {
    await db.update(users)
      .set({ score: sql`${users.score} + ${scoreChange}` })
      .where(eq(users.id, userId));
  }

  async updateUserStreak(userId: number, streak: number): Promise<void> {
    await db.update(users)
      .set({ streak })
      .where(eq(users.id, userId));
  }

  async updateUserLastActivity(userId: number): Promise<void> {
    await db.update(users)
      .set({ lastActivityDate: new Date() })
      .where(eq(users.id, userId));
  }

  // Transactions
  async getTransactions(userId: number): Promise<Transaction[]> {
    return db.select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  // Piggy Bank
  async getPiggyBank(userId: number): Promise<PiggyBank | undefined> {
    const [pb] = await db.select().from(piggyBank).where(eq(piggyBank.userId, userId));
    return pb;
  }

  async createPiggyBank(data: InsertPiggyBank): Promise<PiggyBank> {
    const [pb] = await db.insert(piggyBank).values(data).returning();
    return pb;
  }

  async updatePiggyBankBalance(userId: number, amount: string, rewards: string): Promise<void> {
    await db.update(piggyBank)
      .set({
        balance: sql`${piggyBank.balance}::numeric + ${amount}::numeric`,
        totalDeposited: sql`${piggyBank.totalDeposited}::numeric + ${amount}::numeric`,
        rewardsEarned: sql`${piggyBank.rewardsEarned}::numeric + ${rewards}::numeric`,
        lastDepositDate: new Date(),
      })
      .where(eq(piggyBank.userId, userId));
  }

  // Piggy Deposits
  async getPiggyDeposits(userId: number): Promise<PiggyDeposit[]> {
    return db.select()
      .from(piggyDeposits)
      .where(eq(piggyDeposits.userId, userId))
      .orderBy(desc(piggyDeposits.createdAt));
  }

  async createPiggyDeposit(deposit: InsertPiggyDeposit): Promise<PiggyDeposit> {
    const [newDeposit] = await db.insert(piggyDeposits).values(deposit).returning();
    return newDeposit;
  }

  // Achievements
  async getUserAchievements(userId: number): Promise<UserAchievement[]> {
    return db.select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.earnedAt));
  }

  async hasAchievement(userId: number, achievementType: string): Promise<boolean> {
    const [achievement] = await db.select()
      .from(userAchievements)
      .where(and(
        eq(userAchievements.userId, userId),
        eq(userAchievements.achievementType, achievementType)
      ));
    return !!achievement;
  }

  async createAchievement(achievement: InsertUserAchievement): Promise<UserAchievement> {
    const [newAchievement] = await db.insert(userAchievements).values(achievement).returning();
    return newAchievement;
  }

  // AI Analysis
  async getLatestAiAnalysis(userId: number): Promise<AiAnalysis | undefined> {
    const [analysis] = await db.select()
      .from(aiAnalysis)
      .where(eq(aiAnalysis.userId, userId))
      .orderBy(desc(aiAnalysis.createdAt))
      .limit(1);
    return analysis;
  }

  async createAiAnalysis(analysis: InsertAiAnalysis): Promise<AiAnalysis> {
    const [newAnalysis] = await db.insert(aiAnalysis).values(analysis).returning();
    return newAnalysis;
  }

  // Leaderboard
  async getLeaderboard(): Promise<{ id: number; name: string; score: number; streak: number; rank: number }[]> {
    const result = await db.select({
      id: users.id,
      name: users.name,
      score: users.score,
      streak: users.streak,
    })
      .from(users)
      .orderBy(desc(users.score))
      .limit(100);

    return result.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));
  }

  // UPI Payments
  async getUpiPayments(userId: number): Promise<UpiPayment[]> {
    return await db.select().from(upiPayments).where(eq(upiPayments.userId, userId)).orderBy(desc(upiPayments.createdAt));
  }

  async createUpiPayment(payment: InsertUpiPayment): Promise<UpiPayment> {
    const [upiPayment] = await db.insert(upiPayments).values(payment).returning();
    return upiPayment;
  }

  // UPI IDs
  async getUserUpiIds(userId: number): Promise<UpiId[]> {
    return db.select().from(upiIds).where(eq(upiIds.userId, userId)).orderBy(desc(upiIds.createdAt));
  }

  async createUpiId(upiId: InsertUpiId): Promise<UpiId> {
    const [newUpiId] = await db.insert(upiIds).values(upiId).returning();
    return newUpiId;
  }

  async deleteUpiId(id: number): Promise<void> {
    await db.delete(upiIds).where(eq(upiIds.id, id));
  }

  async setDefaultUpiId(userId: number, upiIdId: number): Promise<void> {
    await db.update(upiIds).set({ isDefault: false }).where(eq(upiIds.userId, userId));
    await db.update(upiIds).set({ isDefault: true }).where(eq(upiIds.id, upiIdId));
  }

  async checkUpiIdExists(upiId: string): Promise<boolean> {
    const [result] = await db.select().from(upiIds).where(eq(upiIds.upiId, upiId));
    return !!result;
  }

  // User Balance
  async getUserBalance(userId: number): Promise<UserBalance | undefined> {
    const [balance] = await db.select().from(userBalance).where(eq(userBalance.userId, userId));
    return balance;
  }

  async createUserBalance(data: InsertUserBalance): Promise<UserBalance> {
    const [balance] = await db.insert(userBalance).values(data).returning();
    return balance;
  }

  async updateUserBalance(userId: number, amount: string): Promise<void> {
    await db.update(userBalance)
      .set({ balance: sql`${userBalance.balance}::numeric + ${amount}::numeric`, updatedAt: new Date() })
      .where(eq(userBalance.userId, userId));
  }
}

export const storage = new DatabaseStorage();
