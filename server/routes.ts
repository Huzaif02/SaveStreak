import { Express } from "express";
import { storage } from "./storage";
import { insertUpiIdSchema, insertUserBalanceSchema } from "@shared/schema";

export function registerRoutes(httpServer: any, app: Express) {
  // UPI IDs routes
  app.get("/api/upi-ids", async (req, res, next) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const upiIds = await storage.getUserUpiIds(req.user!.id);
      res.json(upiIds);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/upi-ids", async (req, res, next) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const parsed = insertUpiIdSchema.parse(req.body);
      const exists = await storage.checkUpiIdExists(parsed.upiId);
      if (exists) {
        return res.status(400).json({ error: "UPI ID already registered" });
      }
      const upiId = await storage.createUpiId({
        ...parsed,
        userId: req.user!.id,
      });
      res.status(201).json(upiId);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/upi-ids/:id", async (req, res, next) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      await storage.deleteUpiId(parseInt(req.params.id));
      res.sendStatus(200);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/upi-ids/:id/default", async (req, res, next) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      await storage.setDefaultUpiId(req.user!.id, parseInt(req.params.id));
      res.sendStatus(200);
    } catch (error) {
      next(error);
    }
  });

  // User Balance routes
  app.get("/api/user-balance", async (req, res, next) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const balance = await storage.getUserBalance(req.user!.id);
      if (!balance) {
        const newBalance = await storage.createUserBalance({
          userId: req.user!.id,
          balance: "10000",
        });
        return res.json(newBalance);
      }
      res.json(balance);
    } catch (error) {
      next(error);
    }
  });
}
