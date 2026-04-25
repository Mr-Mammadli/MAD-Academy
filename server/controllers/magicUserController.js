const User = require("../models/MagicUsers");
const Courses = require("../models/MagicCourses");
const Teachers = require("../models/MagicTeachers");
const News = require("../models/MagicNews");
const Purchases = require("../models/MagicPurchase");

const userController = {
    getAllUsers: async (req, res) => {
        try {
            const users = await User.find();
            res.status(200).json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getUserById: async (req, res) => {
        try {
            const userId = req.params.id;
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }
            res.status(200).json(user);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    createUser: async (req, res) => {
        try {
            let { name, lastName, email, username, password, phone, img, favs, cart } = req.body;
            // Ensure username is lowercased for consistency
            if (username) username = username.toLowerCase();
            
            if (phone) {
                const phoneDigits = phone.replace(/\D/g, '');
                // Check if any user has a phone ending with these digits (at least last 9)
                const existingPhone = await User.findOne({ 
                    phone: { $regex: phoneDigits.slice(-9) + '$' } 
                });
                if (existingPhone) return res.status(400).json({ error: 'duplicate_phone' });
                
                // Final normalization before save: ensure starts with +994
                if (!phone.startsWith('+')) phone = '+' + phone;
            }

            const user = new User({ name, lastName, email, username, password, phone, img, favs, cart });
            await user.save();
            res.status(201).json(user);
        } catch (error) {
            if (error.code === 11000) {
                const key = Object.keys(error.keyPattern)[0];
                return res.status(400).json({ error: `duplicate_${key}` });
            }
            res.status(500).json({ error: error.message });
        }
    },

    updateUser: async (req, res) => {
        try {
            const userId = req.params.id;
            const { currentPassword, ...updates } = req.body;
            
            if (updates.username) updates.username = updates.username.toLowerCase();
            if (updates.phone) {
                const phoneDigits = updates.phone.replace(/\D/g, '');
                const existingPhone = await User.findOne({ 
                    _id: { $ne: userId },
                    phone: { $regex: phoneDigits.slice(-9) + '$' } 
                });
                if (existingPhone) return res.status(400).json({ error: 'duplicate_phone' });
                
                // Final normalization before save
                if (!updates.phone.startsWith('+')) updates.phone = '+' + updates.phone;
            }

            const user = await User.findById(userId);
            if (!user) return res.status(404).json({ message: "User not found" });

            // Only require verification if actually changing password, email, phone or username
            const isSensitiveChange = 
                (updates.password && updates.password !== user.password) ||
                (updates.username && updates.username.toLowerCase() !== user.username) ||
                (updates.phone && updates.phone !== user.phone) ||
                (updates.email && updates.email !== user.email);

            if (isSensitiveChange || currentPassword) {
                // If they are changing sensitive data but didn't provide currentPassword
                if (!currentPassword) {
                    return res.status(400).json({ error: "current_password_required" });
                }

                if (currentPassword !== user.password) {
                    return res.status(400).json({ error: "current_password_wrong" });
                }
            }

            // Sync username and email across other collections if they are changing
            if ((updates.username && updates.username !== user.username) || (updates.email && updates.email !== user.email)) {
                const newUsername = updates.username || user.username;
                const oldUsername = user.username;
                const newEmail = updates.email || user.email;

                const syncTasks = [];

                if (updates.username && updates.username !== oldUsername) {
                    // Update reviews in Courses
                    syncTasks.push(Courses.updateMany({}, 
                        { $set: { "reviews.$[elem].username": newUsername } },
                        { arrayFilters: [{ "elem.userId": userId }] }
                    ));
                    // Update reviews in Teachers
                    syncTasks.push(Teachers.updateMany({}, 
                        { $set: { "reviews.$[elem].username": newUsername } },
                        { arrayFilters: [{ "elem.userId": userId }] }
                    ));
                    // Update comments in News
                    syncTasks.push(News.updateMany({}, 
                        { $set: { "comments.$[elem].user": newUsername } },
                        { arrayFilters: [{ $or: [{ "elem.userId": userId }, { "elem.user": oldUsername }] }] }
                    ));
                    // Update ratings in News
                    syncTasks.push(News.updateMany({}, 
                        { $set: { "ratings.$[elem].user": newUsername } },
                        { arrayFilters: [{ $or: [{ "elem.userId": userId }, { "elem.user": oldUsername }] }] }
                    ));
                }

                // Always sync Purchases if either username or email changes
                const purchaseUpdates = {};
                if (updates.username) purchaseUpdates.userName = newUsername;
                if (updates.email) purchaseUpdates.userEmail = newEmail;
                
                if (Object.keys(purchaseUpdates).length > 0) {
                    syncTasks.push(Purchases.updateMany({ userId: userId }, { $set: purchaseUpdates }));
                }

                await Promise.all(syncTasks);
            }

            const options = { new: true }; // To return the updated document
            const updatedUser = await User.findByIdAndUpdate(userId, updates, options).lean();
            if (!updatedUser) {
                return res.status(404).json({ message: "User not found" });
            }
            
            // Security: Remove password from response
            const { password: _, ...userNoPass } = updatedUser;
            res.status(200).json(userNoPass);
        } catch (error) {
            if (error.code === 11000) {
                const key = Object.keys(error.keyPattern)[0];
                return res.status(400).json({ error: `duplicate_${key}` });
            }
            res.status(500).json({ error: error.message });
        }
    },

    deleteUser: async (req, res) => {
        try {
            const id = req.params.id;
            const user = await User.findById(id);
            if (!user) return res.status(404).json("User not found!");

            const username = user.username;


            await Promise.all([
                // Anonymize reviews and ratings in Courses (to keep the average rating stable)
                Courses.updateMany({}, 
                    { $set: { "reviews.$[elem].userId": null, "reviews.$[elem].username": "Silinmiş İstifadəçi", "ratings.$[rate].userId": null } },
                    { arrayFilters: [{ "elem.userId": id }, { "rate.userId": id }] }
                ),
                // Anonymize reviews and ratings in Teachers
                Teachers.updateMany({}, 
                    { $set: { "reviews.$[elem].userId": null, "reviews.$[elem].username": "Silinmiş İstifadəçi", "ratings.$[rate].userId": null } },
                    { arrayFilters: [{ "elem.userId": id }, { "rate.userId": id }] }
                ),
                // News: Anonymize comments and ratings
                News.updateMany({}, 
                    { $set: { "comments.$[elem].userId": null, "comments.$[elem].user": "Silinmiş İstifadəçi" } },
                    { arrayFilters: [{ $or: [{ "elem.userId": id }, { "elem.user": username }] }] }
                ),
                News.updateMany({}, 
                    { $set: { "ratings.$[elem].userId": null, "ratings.$[elem].user": "Silinmiş İstifadəçi" } },
                    { arrayFilters: [{ $or: [{ "elem.userId": id }, { "elem.user": username }] }] }
                ),
                // Keep Purchases for financial history but disconnect from user
                Purchases.updateMany({ userId: id }, { $set: { userId: null, userName: "Silinmiş İstifadəçi" } })
            ]);

            await User.findByIdAndDelete(id);
            res.status(200).json("User and all related activities deleted!");
        } catch (error) {
            console.error(error);
            res.status(500).json(error);
        }
    },

    login: async (req, res) => {
        try {
            const { username, password } = req.body;
            // Case-insensitive search for the username
            const user = await User.findOne({ 
                username: { $regex: new RegExp(`^${username}$`, 'i') }, 
                password: password 
            });
            
            if (!user) {
                return res.status(401).json({ message: "İstifadəçi adı və ya şifrə yanlışdır!" });
            }
            
            // Security: Remove password from response
            const userObj = user.toObject();
            delete userObj.password;
            res.status(200).json(userObj);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = userController;
