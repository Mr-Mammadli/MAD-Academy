const Teachers = require("../models/MagicTeachers");

const magicTeachersController = {
    getAllTeachers: async (req, res) => {
        try {
            const data = await Teachers.find();
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    postTeacher: async (req, res) => {
        try {
            const teacher = new Teachers({
                img: req.body.img,
                name: req.body.name,
                lastName: req.body.lastName,
                subject: req.body.subject,
                experience: req.body.experience,
                description: req.body.description,
                email: req.body.email,
                phone: req.body.phone,
            });
            await teacher.save();
            res.status(201).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deleteTeachers: async (req, res) => {
        try {
            const id = req.params.id;
            const deleteTeacher = await Teachers.findByIdAndDelete(id);
            res.status(200).json("Teacher Deleted!");
        } catch (error) {
            res.status(500).json(error);
        }
    },
    getTeacherById: async (req, res) => {
        try {
            const id = req.params.id;
            const teacher = await Teachers.findById(id);
            if (!teacher) {
                return res.status(404).json({ message: "Teacher not found" });
            }
            res.status(200).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    updateTeacher: async (req, res) => {
        try {
            const id = req.params.id;
            const updates = req.body;
            const options = { new: true }; // To return the updated document
            const updatedTeacher = await Teachers.findByIdAndUpdate(id, updates, options);
            if (!updatedTeacher) {
                return res.status(404).json({ message: "Teacher not found" });
            }
            res.status(200).json(updatedTeacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    rateTeacher: async (req, res) => {
        try {
            const { id } = req.params;
            const { userId, stars } = req.body;
            const teacher = await Teachers.findById(id);
            if (!teacher) return res.status(404).json({ message: "Teacher not found" });
            teacher.ratings = teacher.ratings.filter(r => r.userId !== userId);
            teacher.ratings.push({ userId, stars });
            await teacher.save();
            res.status(200).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    addReview: async (req, res) => {
        try {
            const { id } = req.params;
            const { userId, username, comment } = req.body;
            const teacher = await Teachers.findById(id);
            if (!teacher) return res.status(404).json({ message: "Teacher not found" });
            teacher.reviews.push({ userId, username, comment });
            await teacher.save();
            res.status(200).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deleteReview: async (req, res) => {
        try {
            const { id, reviewId } = req.params;
            const teacher = await Teachers.findByIdAndUpdate(
                id,
                { $pull: { reviews: { _id: reviewId } } },
                { new: true }
            );
            res.status(200).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    updateReview: async (req, res) => {
        try {
            const { id, reviewId } = req.params;
            const { comment } = req.body;
            const teacher = await Teachers.findOneAndUpdate(
                { _id: id, "reviews._id": reviewId },
                { $set: { "reviews.$.comment": comment } },
                { new: true }
            );
            res.status(200).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    replyToReview: async (req, res) => {
        try {
            const { id, reviewId } = req.params;
            const { adminReply } = req.body;
            const teacher = await Teachers.findOneAndUpdate(
                { _id: id, "reviews._id": reviewId },
                { $set: { "reviews.$.adminReply": adminReply } },
                { new: true }
            );
            if (!teacher) return res.status(404).json({ message: "Teacher or review not found" });
            res.status(200).json(teacher);
        } catch (error) {
            res.status(500).json(error);
        }
    }
};

module.exports = magicTeachersController;
