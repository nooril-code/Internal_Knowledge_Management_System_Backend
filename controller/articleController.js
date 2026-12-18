
const Article = require("../models/Article");
const AuditLog = require("../models/AuditLog");

// Create Article
const createArticle = async (req, res, next) => {
    try {
        const { title, content, category } = req.body;

        const article = await Article.create({
            title,
            content,
            category,
            author: req.user._id,
            status: "DRAFT"
        });

        res.status(201).json({
            message: "Article created successfully",
            article
        });
    } catch (error) {
        next(error);
    }
};

// Get Published Articles
const getArticles = async (req, res, next) => {
    try {
        const articles = await Article.find({
            status: "PUBLISHED"
        })
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: articles.length,
            articles
        });
    } catch (error) {
        next(error);
    }
};

// Get My Articles
const getMyArticles = async (req, res, next) => {
    try {
        const articles = await Article.find({
            author: req.user._id
        })
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: articles.length,
            articles
        });
    } catch (error) {
        next(error);
    }
};

// Get Single Article
const getArticleById = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: "Article not found"
            });
        }

        const isOwner =
            article.author.toString() === req.user._id.toString();

        const isPublished = article.status === "PUBLISHED";

        if (!isOwner && !isPublished) {
            return res.status(403).json({
                message: "You are not allowed to view this article"
            });
        }

        await article.populate("author", "name email");

        res.status(200).json({ article });
    } catch (error) {
        next(error);
    }
};

// Update Own Draft Article
const updateArticle = async (req, res, next) => {
    try {
        const { title, content, category } = req.body;

        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: "Article not found"
            });
        }

        if (article.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You can only edit your own articles"
            });
        }

        if (article.status !== "DRAFT") {
            return res.status(400).json({
                message: "Only draft articles can be edited"
            });
        }

        if (title !== undefined) article.title = title;
        if (content !== undefined) article.content = content;
        if (category !== undefined) article.category = category;

        await article.save();

        res.status(200).json({
            message: "Article updated successfully",
            article
        });
    } catch (error) {
        next(error);
    }
};

// Submit Article for Review
const submitArticle = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: "Article not found"
            });
        }

        if (article.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You can only submit your own articles"
            });
        }

        if (article.status !== "DRAFT") {
            return res.status(400).json({
                message: "Only draft articles can be submitted"
            });
        }

        article.status = "PENDING";
        await article.save();

        res.status(200).json({
            message: "Article submitted for review successfully",
            article
        });
    } catch (error) {
        next(error);
    }
};

// Approve Article
const approveArticle = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: "Article not found"
            });
        }

        if (article.status !== "PENDING") {
            return res.status(400).json({
                message: "Only pending articles can be approved"
            });
        }

        article.status = "PUBLISHED";
        await article.save();

        await AuditLog.create({
            action: "ARTICLE_APPROVED",
            actor: {
                userId: req.user._id,
                email: req.user.email,
                role: req.user.role
            },
            entityType: "ARTICLE",
            entityId: article._id.toString(),
            details: {
                title: article.title,
                previousStatus: "PENDING",
                newStatus: "PUBLISHED"
            }
        });

        res.status(200).json({
            message: "Article approved successfully",
            article
        });
    } catch (error) {
        next(error);
    }
};

// Reject Article
const rejectArticle = async (req, res, next) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: "Article not found"
            });
        }

        if (article.status !== "PENDING") {
            return res.status(400).json({
                message: "Only pending articles can be rejected"
            });
        }

        article.status = "REJECTED";
        await article.save();

        await AuditLog.create({
            action: "ARTICLE_REJECTED",
            actor: {
                userId: req.user._id,
                email: req.user.email,
                role: req.user.role
            },
            entityType: "ARTICLE",
            entityId: article._id.toString(),
            details: {
                title: article.title,
                previousStatus: "PENDING",
                newStatus: "REJECTED"
            }
        });

        res.status(200).json({
            message: "Article rejected successfully",
            article
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createArticle,
    getArticles,
    getMyArticles,
    getArticleById,
    updateArticle,
    submitArticle,
    approveArticle,
    rejectArticle
};
