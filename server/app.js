require('dotenv').config();
const express = require("express");
const cors = require("cors");
const PORT = 8080;
const mongoose = require("mongoose");
const magicNewsController = require("./controllers/magicNewsController");
const magicTeachersController = require("./controllers/magicTeachersController");
const magicCoursesController = require("./controllers/magicCoursesController");
const magicContactController = require("./controllers/magicContactController");
const adminController = require("./controllers/magicAsminsController"); 
const userController = require("./controllers/magicUserController");
const magicPurchaseController = require("./controllers/magicPurchaseController");
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
const DB_URL = process.env.DB_URL;

mongoose.connect(DB_URL)
    .then(() => console.log("Connected to MongoDB!"))
    .catch(error => console.error("Connection error:", error));

// News routes
app.get("/news", magicNewsController.getAllNews);
app.post("/news", magicNewsController.postNews);
app.delete("/news/:id", magicNewsController.deleteNew);
app.get("/news/:id", magicNewsController.getNewsById);
app.put("/news/:id", magicNewsController.updateNews); 
app.post("/news/:id/like", magicNewsController.likeNews);
app.post("/news/:id/unlike", magicNewsController.unlikeNews);
app.post("/news/:id/comment", magicNewsController.addComment);
app.post("/news/:id/rate", magicNewsController.addRating);
app.delete("/news/:id/comments/:commentId", magicNewsController.deleteComment);
app.put("/news/:id/comments/:commentId", magicNewsController.updateComment);
app.post("/news/:id/comments/:commentId/reply", magicNewsController.replyToComment);

// Teachers routes
app.get("/teachers", magicTeachersController.getAllTeachers);
app.post("/teachers", magicTeachersController.postTeacher);
app.delete("/teachers/:id", magicTeachersController.deleteTeachers);
app.get("/teachers/:id", magicTeachersController.getTeacherById);
app.put("/teachers/:id", magicTeachersController.updateTeacher);
app.post("/teachers/:id/rate", magicTeachersController.rateTeacher);
app.post("/teachers/:id/review", magicTeachersController.addReview);
app.delete("/teachers/:id/reviews/:reviewId", magicTeachersController.deleteReview);
app.put("/teachers/:id/reviews/:reviewId", magicTeachersController.updateReview);
app.post("/teachers/:id/reviews/:reviewId/reply", magicTeachersController.replyToReview);


// Courses routes
app.get("/courses", magicCoursesController.getAllCourses);
app.post("/courses", magicCoursesController.postCourse);
app.delete("/courses/:id", magicCoursesController.deleteCourses);
app.get("/courses/:id", magicCoursesController.getCourseById);
app.put("/courses/:id", magicCoursesController.updateCourse);
app.post("/courses/:id/rate", magicCoursesController.rateCourse);
app.post("/courses/:id/review", magicCoursesController.reviewCourse);
app.delete("/courses/:id/reviews/:reviewId", magicCoursesController.deleteReview);
app.put("/courses/:id/reviews/:reviewId", magicCoursesController.updateReview);
app.post("/courses/:id/reviews/:reviewId/reply", magicCoursesController.replyToReview);

// Contacts routes
app.get("/contacts", magicContactController.getAllContact);
app.post("/contacts", magicContactController.postContact);
app.delete("/contacts/:id", magicContactController.deleteContact);
app.get("/contacts/:id", magicContactController.getContactById);
app.put("/contacts/:id", magicContactController.updateContact); 

// Admin routes
app.get("/admins", adminController.getAllAdmins);
app.post("/admins", adminController.createAdmin);
app.post("/admins/login", adminController.login);
app.delete("/admins/:id", adminController.deleteAdmin);
app.put("/admins/:id", adminController.updateAdmin); 


// User routes
app.get("/users", userController.getAllUsers);
app.get("/users/:id", userController.getUserById); // Added this missing route
app.post("/users", userController.createUser);
app.post("/users/login", userController.login);
app.delete("/users/:id", userController.deleteUser);
app.put("/users/:id", userController.updateUser); 

// Purchase routes
app.get("/purchases", magicPurchaseController.getAllPurchases);
app.post("/purchases", magicPurchaseController.createPurchase);
app.get("/purchases/user/:userId", magicPurchaseController.getPurchasesByUser);
app.get("/purchases/stats", magicPurchaseController.getStats);
app.delete("/purchases/:id", magicPurchaseController.deletePurchase);

// Stripe Checkout (Elements) PaymentIntent
app.post("/create-payment-intent", async (req, res) => {
    const { amount, currency, metadata } = req.body;
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    console.log("Creating PaymentIntent for amount:", amount);
    console.log("Stripe Key Loaded (masked):", process.env.STRIPE_SECRET_KEY ? `${process.env.STRIPE_SECRET_KEY.slice(0, 7)}...${process.env.STRIPE_SECRET_KEY.slice(-4)}` : "NOT LOADED");
    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // convert to cents
            currency: currency || 'usd',
            metadata: metadata || {},
            automatic_payment_methods: { enabled: true },
        });
        res.send({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
        console.error("Stripe Detailed Error:", JSON.stringify(error, null, 2));
        res.status(500).send({ error: error.message });
    }
});
app.listen(PORT, () => {
    console.log("Your App is running on port", PORT);
});
