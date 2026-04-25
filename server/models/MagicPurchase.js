const mongoose = require('mongoose');

const PurchaseSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userEmail: { type: String, required: true },
    userName: { type: String, required: true },
    courseId: { type: String, required: true },
    courseTitle: { type: mongoose.Schema.Types.Mixed, required: true },
    price: { type: Number, required: true },
    count: { type: Number, default: 1 },
    code: { type: String },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("purchases", PurchaseSchema);
