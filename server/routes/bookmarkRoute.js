import express from "express";
import { verifyUser } from "../utils/verifyUser.js";
import {
  addBookmark, removeBookmark, getBookmarks, getBookmarkStatus,
  getReadingLists, createReadingList, updateReadingList, deleteReadingList,
  addPostToReadingList, removePostFromReadingList,
} from "../controllers/bookmarkController.js";

const router = express.Router();
router.use(verifyUser);
router.get("/lists", getReadingLists);
router.post("/lists", createReadingList);
router.patch("/lists/:listId", updateReadingList);
router.delete("/lists/:listId", deleteReadingList);
router.post("/lists/:listId/posts/:postId", addPostToReadingList);
router.delete("/lists/:listId/posts/:postId", removePostFromReadingList);
router.get("/status/:postId", getBookmarkStatus);
router.get("/", getBookmarks);
router.post("/:postId", addBookmark);
router.delete("/:postId", removeBookmark);
export default router;
