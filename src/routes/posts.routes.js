import { Router } from "express";
import {
  addPostAction,
  removePostAction,
  getTopics,
  getTopicOptions,
  getReportCategories,
  getPosts,
  getPostsByIdEngagement,
  createPostsByIdView,
  putPostsByIdShare,
  getPostsById,
  createPosts,
  putPostsByIdPollVote,
  deletePostsByIdPollVote,
  updatePostsById,
  deletePostsById,
  putPostsByIdReaction,
  deletePostsByIdReaction,
  deleteHiddenAll,
  getPostsByIdComments,
  updatePostsByIdCommentsByCommentId,
  createPostsByIdComments,
  putPostsByIdCommentsByCommentIdReaction,
  deletePostsByIdCommentsByCommentIdReaction,
  createPostsByIdCommentsByCommentIdReports,
  getPostsByIdNotes,
  createPostsByIdNotes,
  createPostsByIdReports,
} from "../controllers/posts.controller.js";

export const posts = Router();
posts.get("/topics", getTopics);
posts.get("/topic-options", getTopicOptions);
// Report options are admin-managed (report_categories / report_subcategories).
posts.get("/report-categories", getReportCategories);
posts.get("/", getPosts);
posts.get("/:id/engagement", getPostsByIdEngagement);
posts.post("/:id/view", createPostsByIdView);
posts.put("/:id/share", putPostsByIdShare);
posts.get("/:id", getPostsById);
posts.post("/", createPosts);
// Vote (or change your vote) while the poll is open. Single-choice polls take
// exactly one option; multiple-choice polls take one or more.
posts.put("/:id/poll/vote", putPostsByIdPollVote);
posts.delete("/:id/poll/vote", deletePostsByIdPollVote);
// Authors can fix their own post. The "edited" marker is only set when something changed.
posts.patch("/:id", updatePostsById);
posts.delete("/:id", deletePostsById);
posts.put("/:id/reaction", putPostsByIdReaction);
posts.delete("/:id/reaction", deletePostsByIdReaction);
for (const [route, table] of [
  ["bookmark", "bookmarks"],
  ["repost", "reposts"],
  ["hide", "hidden_posts"],
]) {
  posts.put(`/:id/${route}`, addPostAction(table));
  posts.delete(`/:id/${route}`, removePostAction(table));
}
posts.delete("/hidden/all", deleteHiddenAll);
posts.get("/:id/comments", getPostsByIdComments);
posts.patch("/:id/comments/:commentId", updatePostsByIdCommentsByCommentId);
posts.post("/:id/comments", createPostsByIdComments);
posts.put(
  "/:id/comments/:commentId/reaction",
  putPostsByIdCommentsByCommentIdReaction,
);
posts.delete(
  "/:id/comments/:commentId/reaction",
  deletePostsByIdCommentsByCommentIdReaction,
);
posts.post(
  "/:id/comments/:commentId/reports",
  createPostsByIdCommentsByCommentIdReports,
);
posts.get("/:id/notes", getPostsByIdNotes);
posts.post("/:id/notes", createPostsByIdNotes);
posts.post("/:id/reports", createPostsByIdReports);
