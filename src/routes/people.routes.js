import { Router } from "express";
import {
  getCompaniesById,
  createCompanies,
  getNetworkStats,
  getCompanies,
  getUsers,
  getUsersUsernameAvailable,
  putMePassword,
  getMePrivacy,
  putMePrivacy,
  getUsersById,
  getUsersByIdStats,
  getUsersByIdFollowers,
  getUsersByIdFollowing,
  getUsersByIdConnections,
  getUsersByIdReactions,
  putMeImagesByKind,
  deleteMeImagesByKind,
  updateMe,
  putUsersByIdFollow,
  deleteUsersByIdFollow,
  getConnections,
  createConnections,
  updateConnectionsById,
  deleteConnectionsById,
} from "../controllers/people.controller.js";

export const people = Router();
people.get("/companies/:id", getCompaniesById);
// Any member can add a company that is missing from the list. A name that already
// exists (case-insensitive) returns the existing company instead of a duplicate.
people.post("/companies", createCompanies);
people.get("/network/stats", getNetworkStats);
people.get("/companies", getCompanies);
people.get("/users", getUsers);
people.get("/users/username-available", getUsersUsernameAvailable);
// Change the signed-in member's own password. The current password is required,
// and every other session is signed out (this one stays). A wrong current password
// answers 400, not 401, so the app does not treat it as an expired session.
people.put("/me/password", putMePassword);
people.get("/me/privacy", getMePrivacy);
people.put("/me/privacy", putMePrivacy);
people.get("/users/:id", getUsersById);
people.get("/users/:id/stats", getUsersByIdStats);
people.get("/users/:id/followers", getUsersByIdFollowers);
people.get("/users/:id/following", getUsersByIdFollowing);
people.get("/users/:id/connections", getUsersByIdConnections);
// Only the member can see who reacted to their posts.
people.get("/users/:id/reactions", getUsersByIdReactions);
people.put("/me/images/:kind", putMeImagesByKind);
people.delete("/me/images/:kind", deleteMeImagesByKind);
people.patch("/me", updateMe);
people.put("/users/:id/follow", putUsersByIdFollow);
people.delete("/users/:id/follow", deleteUsersByIdFollow);
people.get("/connections", getConnections);
people.post("/connections", createConnections);
people.patch("/connections/:id", updateConnectionsById);
people.delete("/connections/:id", deleteConnectionsById);
