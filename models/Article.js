
const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        content: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["DRAFT", "PENDING", "PUBLISHED", "REJECTED"],
            default: "DRAFT"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Article", articleSchema);
