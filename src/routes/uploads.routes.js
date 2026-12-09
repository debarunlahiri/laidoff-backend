import { Router } from "express";
import { upload, createUploads } from "../controllers/uploads.controller.js";

export const uploads = Router();
uploads.post("/", upload.single("photo"), createUploads);
