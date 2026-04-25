const News = require("../models/MagicNews");

const magicNewsController = {
    getAllNews: async (req, res) => {
        try {
            const data = await News.find();
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    postNews: async (req, res) => {
        try {
            const oneNew = new News({
                img: req.body.img,
                title: req.body.title,
                description: req.body.description,
                date: Date.now()
            });
            await oneNew.save();
            res.status(201).json(oneNew);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deleteNew: async (req, res) => {
        try {
            const id = req.params.id;
            const deletedNew = await News.findByIdAndDelete(id);
            res.status(200).json("News Deleted!");
        } catch (error) {
            res.status(500).json(error);
        }
    },
    getNewsById: async (req, res) => {
        try {
            const id = req.params.id;
            const idNew = await News.findById(id);
            if (!idNew) {
                return res.status(404).json({ message: "News not found" });
            }
            res.status(200).json(idNew);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    updateNews: async (req, res) => {
        try {
            const id = req.params.id;
            const updates = req.body;
            const options = { new: true }; // To return the updated document
            const updatedNews = await News.findByIdAndUpdate(id, updates, options);
            if (!updatedNews) {
                return res.status(404).json({ message: "News not found" });
            }
            res.status(200).json(updatedNews);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    likeNews: async (req, res) => {
        try {
            const { user, userId } = req.body;
            const news = await News.findById(req.params.id);
            if (!news) return res.status(404).json({ message: "News not found" });

            if (!Array.isArray(news.likes)) news.likes = [];
            if (!Array.isArray(news.unlikes)) news.unlikes = [];

            // Check if user (by ID or Username) already liked
            const isLiked = news.likes.some(l => (userId && l === userId) || (user && l === user));
            
            if (isLiked) {
                // Remove like (toggle off) - remove any occurrences of ID or Username
                news.likes = news.likes.filter(l => l !== userId && l !== user);
            } else {
                // Remove from unlikes first if they are switching
                news.unlikes = news.unlikes.filter(u => u !== userId && u !== user);
                // Push the best identifier (userId preferred)
                news.likes.push(userId || user);
            }
            await news.save();
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    unlikeNews: async (req, res) => {
        try {
            const { user, userId } = req.body;
            const news = await News.findById(req.params.id);
            if (!news) return res.status(404).json({ message: "News not found" });

            if (!Array.isArray(news.likes)) news.likes = [];
            if (!Array.isArray(news.unlikes)) news.unlikes = [];

            // Check if user (by ID or Username) already unliked
            const isUnliked = news.unlikes.some(u => (userId && u === userId) || (user && u === user));

            if (isUnliked) {
                // Remove unlike
                news.unlikes = news.unlikes.filter(u => u !== userId && u !== user);
            } else {
                // Remove from likes first if they are switching
                news.likes = news.likes.filter(l => l !== userId && l !== user);
                // Push the best identifier
                news.unlikes.push(userId || user);
            }
            await news.save();
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    addComment: async (req, res) => {
        try {
            const { user, userId, text } = req.body;
            const news = await News.findByIdAndUpdate(
                req.params.id,
                { $push: { comments: { userId, user, text } } },
                { new: true }
            );
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    addRating: async (req, res) => {
        try {
            const { user, userId, value } = req.body;
            const news = await News.findById(req.params.id);
            if (!news) return res.status(404).json({ message: "News not found" });

            // Check if user already rated - prioritize userId
            const existingRatingIndex = news.ratings.findIndex(r => 
                (userId && r.userId === userId) || (!r.userId && r.user === user)
            );
            if (existingRatingIndex > -1) {
                news.ratings[existingRatingIndex].value = value;
            } else {
                news.ratings.push({ userId, user, value });
            }
            await news.save();
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deleteComment: async (req, res) => {
        try {
            const { id, commentId } = req.params;
            const news = await News.findByIdAndUpdate(
                id,
                { $pull: { comments: { _id: commentId } } },
                { new: true }
            );
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    updateComment: async (req, res) => {
        try {
            const { id, commentId } = req.params;
            const { text } = req.body;
            const news = await News.findOneAndUpdate(
                { _id: id, "comments._id": commentId },
                { $set: { "comments.$.text": text } },
                { new: true }
            );
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    replyToComment: async (req, res) => {
        try {
            const { id, commentId } = req.params;
            const { adminReply } = req.body;
            const news = await News.findOneAndUpdate(
                { _id: id, "comments._id": commentId },
                { $set: { "comments.$.adminReply": adminReply } },
                { new: true }
            );
            if (!news) return res.status(404).json({ message: "News or comment not found" });
            res.status(200).json(news);
        } catch (error) {
            res.status(500).json(error);
        }
    }
};

module.exports = magicNewsController;
