import { Router } from "express";
import { getDailyReminder } from "../controllers/daily-reminder.controller.js";

export const dailyReminder = Router();
dailyReminder.get("/", getDailyReminder);
