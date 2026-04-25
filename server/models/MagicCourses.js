const mongoose = require('mongoose');

const MagicCoursesSchema = mongoose.Schema({
    img: String,
    title: {
        az: { type: String, default: "" },
        en: { type: String, default: "" },
        tr: { type: String, default: "" }
    },
    price: Number,
    description: {
        az: { type: String, default: "" },
        en: { type: String, default: "" },
        tr: { type: String, default: "" }
    },
    teacherId: String,
    duration: { type: Number, default: 0 },
    salePrice: { type: Number, default: null },
    purchaseCount: { type: Number, default: 0 },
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

module.exports = mongoose.model("courses", MagicCoursesSchema);