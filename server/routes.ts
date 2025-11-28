import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { analyzeSpending } from "./openai";
import { insertTransactionSchema } from "@shared/schema";

// Achievement check and award helper
async function checkAndAwardAchievements(userId: number) {
  const piggy = await storage.getPiggyBank(userId);
  const user = await storage.getUser(userId);
  const deposits = await storage.getPiggyDeposits(userId);

  if (!piggy || !user) return;

  const balance = parseFloat(piggy.balance);
  const achievementsToCheck = [
    { type: "first_save", condition: deposits.length >= 1, points: 50 },
    { type: "saved_100", condition: balance >= 100, points: 200 },
    { type: "saved_500", condition: balance >= 500, points: 500 },
    { type: "saved_1000", condition: balance >= 1000, points: 1000 },
    { type: "streak_3", condition: user.streak >= 3, points: 100 },
    { type: "streak_7", condition: user.streak >= 7, points: 250 },
    { type: "streak_30", condition: user.streak >= 30, points: 1000 },
  ];

  for (const achievement of achievementsToCheck) {
    if (achievement.condition) {
      const hasIt = await storage.hasAchievement(userId, achievement.type);
      if (!hasIt) {
        await storage.createAchievement({
          userId,
          achievementType: achievement.type,
        });
        await storage.updateUserScore(userId, achievement.points);
      }
    }
  }
}

// Update streak helper
async function updateStreak(userId: number) {
  const user = await storage.getUser(userId);
  if (!user) return;

  const now = new Date();
  const lastActivity = user.lastActivityDate;

  if (lastActivity) {
    const diffDays = Math.floor(
      (now.getTime() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) {
      // Same day, no change
      return;
    } else if (diffDays === 1) {
      // Consecutive day, increment streak
      await storage.updateUserStreak(userId, user.streak + 1);
    } else {
      // Streak broken, reset to 1
      await storage.updateUserStreak(userId, 1);
    }
  } else {
    // First activity
    await storage.updateUserStreak(userId, 1);
  }

  await storage.updateUserLastActivity(userId);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).send("Unauthorized");
    }
    next();
  };

  // ========== TRANSACTIONS ==========
  app.get("/api/transactions", requireAuth, async (req, res, next) => {
    try {
      const transactions = await storage.getTransactions(req.user!.id);
      res.json(transactions);
    } catch (error) {
      next(error);
    }
  });

  // ========== UPI PAYMENTS ==========
  app.get("/api/upi-payments", requireAuth, async (req, res, next) => {
    try {
      const payments = await storage.getUpiPayments(req.user!.id);
      res.json(payments);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/upi-payment", requireAuth, async (req, res, next) => {
    try {
      const { receiverUpi, amount, note } = req.body;

      if (!receiverUpi || !amount || !note) {
        return res.status(400).send("Receiver UPI, amount, and note are required");
      }

      const payment = await storage.createUpiPayment({
        userId: req.user!.id,
        receiverUpi,
        amount,
        note,
      });

      // Award points for payment
      const pointsEarned = Math.floor(parseFloat(amount) * 0.5);
      await storage.updateUserScore(req.user!.id, Math.max(pointsEarned, 5));

      // Update streak
      await updateStreak(req.user!.id);

      // Check achievements
      await checkAndAwardAchievements(req.user!.id);

      res.status(201).json(payment);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/transactions", requireAuth, async (req, res, next) => {
    try {
      const { amount, category, note, type } = req.body;

      if (!amount || !category || !note || !type) {
        return res.status(400).send("All fields are required");
      }

      if (!["expense", "income"].includes(type)) {
        return res.status(400).send("Type must be 'expense' or 'income'");
      }

      const transaction = await storage.createTransaction({
        userId: req.user!.id,
        amount,
        category,
        note,
        type,
      });

      // Award points for tracking transactions
      await storage.updateUserScore(req.user!.id, 10);
      
      // Update streak
      await updateStreak(req.user!.id);

      // Check achievements
      await checkAndAwardAchievements(req.user!.id);

      res.status(201).json(transaction);
    } catch (error) {
      next(error);
    }
  });

  // ========== PIGGY BANK ==========
  app.get("/api/piggy-bank", requireAuth, async (req, res, next) => {
    try {
      let piggy = await storage.getPiggyBank(req.user!.id);
      
      if (!piggy) {
        // Create piggy bank if doesn't exist
        piggy = await storage.createPiggyBank({
          userId: req.user!.id,
          balance: "0",
          totalDeposited: "0",
          rewardsEarned: "0",
        });
      }

      res.json(piggy);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/piggy-bank/deposits", requireAuth, async (req, res, next) => {
    try {
      const deposits = await storage.getPiggyDeposits(req.user!.id);
      res.json(deposits);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/piggy-bank/deposit", requireAuth, async (req, res, next) => {
    try {
      const { amount } = req.body;

      if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).send("Amount must be a positive number");
      }

      // Check if piggy bank exists
      let piggy = await storage.getPiggyBank(req.user!.id);
      if (!piggy) {
        piggy = await storage.createPiggyBank({
          userId: req.user!.id,
          balance: "0",
          totalDeposited: "0",
          rewardsEarned: "0",
        });
      }

      // Calculate a small bonus reward (0.5% instant bonus)
      const bonusReward = (parseFloat(amount) * 0.005).toFixed(2);

      // Update piggy bank balance
      await storage.updatePiggyBankBalance(req.user!.id, amount, bonusReward);

      // Create deposit record
      const deposit = await storage.createPiggyDeposit({
        userId: req.user!.id,
        amount,
      });

      // Award points for saving
      const pointsEarned = Math.floor(parseFloat(amount) * 0.5); // 0.5 points per dollar
      await storage.updateUserScore(req.user!.id, Math.max(pointsEarned, 5));

      // Update streak
      await updateStreak(req.user!.id);

      // Check achievements
      await checkAndAwardAchievements(req.user!.id);

      res.status(201).json(deposit);
    } catch (error) {
      next(error);
    }
  });

  // ========== ACHIEVEMENTS ==========
  app.get("/api/achievements", requireAuth, async (req, res, next) => {
    try {
      const achievements = await storage.getUserAchievements(req.user!.id);
      res.json(achievements);
    } catch (error) {
      next(error);
    }
  });

  // ========== LEADERBOARD ==========
  app.get("/api/leaderboard", requireAuth, async (req, res, next) => {
    try {
      const leaderboard = await storage.getLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      next(error);
    }
  });

  // ========== AI ANALYSIS ==========
  app.get("/api/ai-analysis", requireAuth, async (req, res, next) => {
    try {
      const analysis = await storage.getLatestAiAnalysis(req.user!.id);
      if (!analysis) {
        return res.status(404).send("No analysis found. Generate one first.");
      }
      res.json(analysis);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ai-analysis", requireAuth, async (req, res, next) => {
    try {
      if (!process.env.OPENAI_API_KEY) {
        return res.status(503).send("AI analysis is not available. Please configure OpenAI API key.");
      }

      const transactions = await storage.getTransactions(req.user!.id);

      if (transactions.length < 3) {
        return res.status(400).send("Need at least 3 transactions to generate analysis");
      }

      const expenses = transactions.filter(t => t.type === "expense");
      const income = transactions.filter(t => t.type === "income");

      const totalExpenses = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalIncome = income.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

      const analysisResult = await analyzeSpending(
        transactions.map(t => ({
          category: t.category,
          amount: t.amount,
          type: t.type,
          note: t.note,
        })),
        totalIncome,
        totalExpenses,
        savingsRate
      );

      const analysis = await storage.createAiAnalysis({
        userId: req.user!.id,
        analysis: analysisResult.analysis,
        recommendations: analysisResult.recommendations,
      });

      // Award points for using AI analysis
      await storage.updateUserScore(req.user!.id, 25);

      res.status(201).json(analysis);
    } catch (error) {
      next(error);
    }
  });

  return httpServer;
}
