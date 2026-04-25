const Purchase = require("../models/MagicPurchase");
const Course = require("../models/MagicCourses");

const magicPurchaseController = {
    getAllPurchases: async (req, res) => {
        try {
            const data = await Purchase.find().sort({ date: -1 });
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    createPurchase: async (req, res) => {
        try {
            const purchase = new Purchase(req.body);
            await purchase.save();
            
            // Increment course purchase count by the amount purchased
            if (req.body.courseId) {
                const countToAdd = parseInt(req.body.count) || 1;
                await Course.findByIdAndUpdate(req.body.courseId, { $inc: { purchaseCount: countToAdd } });
            }

            res.status(201).json(purchase);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    getPurchasesByUser: async (req, res) => {
        try {
            const { userId } = req.params;
            const data = await Purchase.find({ userId }).sort({ date: -1 });
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    getStats: async (req, res) => {
        try {
            const purchases = await Purchase.find();
            const totalEarnings = purchases.reduce((acc, curr) => acc + curr.price, 0);
            
            // Group by month for chart
            const chartData = {};
            purchases.forEach(p => {
                const month = new Date(p.date).toLocaleString('default', { month: 'short' });
                chartData[month] = (chartData[month] || 0) + p.price;
            });

            res.status(200).json({
                totalEarnings,
                count: purchases.length,
                chartData
            });
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deletePurchase: async (req, res) => {
        try {
            const { id } = req.params;
            const purchaseToRemove = await Purchase.findById(id);
            
            if (purchaseToRemove) {
                // Decrement course purchase count
                if (purchaseToRemove.courseId) {
                    const countToSubtract = parseInt(purchaseToRemove.count) || 1;
                    await Course.findByIdAndUpdate(purchaseToRemove.courseId, { 
                        $inc: { purchaseCount: -countToSubtract } 
                    });
                }
                await Purchase.findByIdAndDelete(id);
                res.status(200).json({ message: "Purchase deleted and course count updated!" });
            } else {
                res.status(404).json({ message: "Purchase not found" });
            }
        } catch (error) {
            res.status(500).json(error);
        }
    }
};

module.exports = magicPurchaseController;
