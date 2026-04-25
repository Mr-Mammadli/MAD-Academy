const mongoose = require('mongoose');

const MagicNewsSchema = mongoose.Schema({
    img: String,
    title: {
        az: { type: String, default: "" },
        en: { type: String, default: "" },
        tr: { type: String, default: "" }
    },
    description: {
        az: { type: String, default: "" },
        en: { type: String, default: "" },
        tr: { type: String, default: "" }
    },
    date: { type: Date, default: Date.now },
    likes: [String], // Array of User IDs
    unlikes: [String], // Array of User IDs
    comments: [
        {
            userId: String,
            user: String, // username for display
            text: String,
            adminReply: { type: String, default: null },
            date: { type: Date, default: Date.now }
        }
    ],
    ratings: [
        {
            userId: String,
            user: String, // username for display
            value: Number // 1 to 10
        }
    ]
});

module.exports = mongoose.model("news", MagicNewsSchema);
