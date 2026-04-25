const mongoose = require('mongoose');

const MagicTeachersSachema = mongoose.Schema({
    img: String,
    name: String,
    lastName: String,
    subject: {
        az: { type: String, default: "" },
        en: { type: String, default: "" },
        tr: { type: String, default: "" }
    },
    experience: Number,
    description: {
        az: { type: String, default: "" },
        en: { type: String, default: "" },
        tr: { type: String, default: "" }
    },
    email: String,
    phone: String,
    ratings: [
        {
            userId: String,
            stars: Number
        }
    ],
    reviews: [
        {
            userId: String,
            username: String,
            comment: String,
            adminReply: { type: String, default: null },
            createdAt: { type: Date, default: Date.now }
        }
    ]
});

module.exports = mongoose.model("teachers", MagicTeachersSachema);