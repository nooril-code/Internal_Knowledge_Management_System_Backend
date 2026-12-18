
const express = require("express");
const router = express.Router();

const {
    createArticle,
    getArticles,
    getMyArticles,
    getArticleById,
    updateArticle,
    submitArticle,
    approveArticle,
    rejectArticle
} = require("../controller/articleController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Create Article
router.post("/", protect, createArticle);

// Get Published Articles
router.get("/", protect, getArticles);

// Get My Articles
router.get("/my-articles", protect, getMyArticles);

// Submit Article for Review
router.patch("/:id/submit", protect, submitArticle);

// Approve Article (Reviewer/Admin only)
router.patch(
    "/:id/approve",
    protect,
    authorize("REVIEWER", "ADMIN"),
    approveArticle
);

// Reject Article (Reviewer/Admin only)
router.patch(
    "/:id/reject",
    protect,
    authorize("REVIEWER", "ADMIN"),
    rejectArticle
);

// Update Own Draft Article
router.put("/:id", protect, updateArticle);

// Get Article by ID
router.get("/:id", protect, getArticleById);

module.exports = router;
