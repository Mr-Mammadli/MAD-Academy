const Courses = require("../models/MagicCourses");

const magicCoursesController = {
    getAllCourses: async (req, res) => {
        try {
            const data = await Courses.find();
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    postCourse: async (req, res) => {
        try {
            const course = new Courses({
                img: req.body.img,
                title: req.body.title,
                price: req.body.price,
                description: req.body.description,
                teacherId: req.body.teacherId,
                duration: req.body.duration,
                salePrice: req.body.salePrice
            });
            await course.save();
            res.status(201).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deleteCourses: async (req, res) => {
        try {
            const id = req.params.id;
            const deleteCourse = await Courses.findByIdAndDelete(id);
            res.status(200).json("Program Deleted!");
        } catch (error) {
            res.status(500).json(error);
        }
    },
    getCourseById: async (req, res) => {
        try {
            const id = req.params.id;
            const course = await Courses.findById(id);
            if (!course) {
                return res.status(404).json({ message: "Program not found" });
            }
            res.status(200).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    updateCourse: async (req, res) => {
        try {
            const id = req.params.id;
            const updates = req.body;
            const options = { new: true }; // To return the updated document
            const updatedCourse = await Courses.findByIdAndUpdate(id, updates, options);
            if (!updatedCourse) {
                return res.status(404).json({ message: "Course not found" });
            }
            res.status(200).json(updatedCourse);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    rateCourse: async (req, res) => {
        try {
            const { id } = req.params;
            const { userId, stars } = req.body;
            const course = await Courses.findById(id);
            if (!course) return res.status(404).json({ message: "Course not found" });

            // Remove previous rating from this user if exists
            course.ratings = course.ratings.filter(r => r.userId !== userId);
            // Add new rating
            course.ratings.push({ userId, stars });
            await course.save();
            res.status(200).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    reviewCourse: async (req, res) => {
        try {
            const { id } = req.params;
            const { userId, username, comment } = req.body;
            const course = await Courses.findById(id);
            if (!course) return res.status(404).json({ message: "Course not found" });

            if (!course.reviews) course.reviews = [];
            course.reviews.push({ userId, username, comment });
            await course.save();
            res.status(200).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    deleteReview: async (req, res) => {
        try {
            const { id, reviewId } = req.params;
            const course = await Courses.findByIdAndUpdate(
                id,
                { $pull: { reviews: { _id: reviewId } } },
                { new: true }
            );
            res.status(200).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    updateReview: async (req, res) => {
        try {
            const { id, reviewId } = req.params;
            const { comment } = req.body;
            const course = await Courses.findOneAndUpdate(
                { _id: id, "reviews._id": reviewId },
                { $set: { "reviews.$.comment": comment } },
                { new: true }
            );
            res.status(200).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    },
    replyToReview: async (req, res) => {
        try {
            const { id, reviewId } = req.params;
            const { adminReply } = req.body;
            const course = await Courses.findOneAndUpdate(
                { _id: id, "reviews._id": reviewId },
                { $set: { "reviews.$.adminReply": adminReply } },
                { new: true }
            );
            if (!course) return res.status(404).json({ message: "Course or review not found" });
            res.status(200).json(course);
        } catch (error) {
            res.status(500).json(error);
        }
    }
};

module.exports = magicCoursesController;
