const Admin = require('../models/MagicAdmins');

const adminController = {
    getAllAdmins: async (req, res) => {
        try {
            const admins = await Admin.find();
            res.status(200).json(admins);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getAdminById: async (req, res) => {
        try {
            const admin = await Admin.findById(req.params.id);
            if (!admin) {
                return res.status(404).json({ message: "Admin not found" });
            }
            res.status(200).json(admin);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    createAdmin: async (req, res) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (req.body.email && !emailRegex.test(req.body.email)) {
            return res.status(400).json({ error: 'E-poçt formatı yanlışdır' });
        }
        if (req.body.password && req.body.password.length < 6) {
            return res.status(400).json({ error: 'Şifrə ən azı 6 simvoldan ibarət olmalıdır' });
        }
        try {
            const admin = new Admin(req.body);
            await admin.save();
            res.status(201).json(admin);
        } catch (error) {
            if (error.code === 11000) {
                const field = Object.keys(error.keyPattern)[0];
                return res.status(400).json({ error: `${field === 'username' ? 'İstifadəçi adı' : 'E-poçt'} artıq mövcuddur` });
            }
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map(err => {
                    const path = err.path;
                    if (path === 'username') return 'İstifadəçi adı tələb olunur';
                    if (path === 'password') return 'Şifrə tələb olunur';
                    if (path === 'email') return 'E-poçt tələb olunur';
                    return err.message;
                });
                return res.status(400).json({ error: errors.join(', ') });
            }
            res.status(400).json({ error: error.message });
        }
    },

    updateAdmin: async (req, res) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (req.body.email && !emailRegex.test(req.body.email)) {
            return res.status(400).json({ error: 'E-poçt formatı yanlışdır' });
        }
        if (req.body.password && req.body.password.length < 6) {
            return res.status(400).json({ error: 'Şifrə ən azı 6 simvoldan ibarət olmalıdır' });
        }
        try {
            const currentAdmin = await Admin.findById(req.params.id);
            if (!currentAdmin) return res.status(404).json({ error: 'Admin tapılmadı' });

            const updateData = { ...req.body };

            // If a new password is provided, we MUST verify the current one
            if (updateData.password && updateData.password.trim() !== '') {
                if (!updateData.currentPassword) {
                    return res.status(400).json({ error: 'Şifrəni dəyişmək üçün cari şifrənizi daxil etməlisiniz!' });
                }
                if (updateData.currentPassword !== currentAdmin.password) {
                    return res.status(400).json({ error: 'Cari şifrə yanlışdır!' });
                }
            } else {
                // If no new password is being set, delete it from updateData to avoid overwriting with empty
                delete updateData.password;
            }

            // Remove currentPassword from updateData before saving to DB
            delete updateData.currentPassword;

            const admin = await Admin.findByIdAndUpdate(req.params.id, updateData, { new: true });
            if (!admin) {
                return res.status(404).json({ message: "Admin not found" });
            }
            res.status(200).json(admin);
        } catch (error) {
            if (error.code === 11000) {
                const field = Object.keys(error.keyPattern)[0];
                return res.status(400).json({ error: `${field === 'username' ? 'İstifadəçi adı' : 'E-poçt'} artıq mövcuddur` });
            }
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map(err => {
                    const path = err.path;
                    if (path === 'username') return 'İstifadəçi adı tələb olunur';
                    if (path === 'password') return 'Şifrə tələb olunur';
                    if (path === 'email') return 'E-poçt tələb olunur';
                    return err.message;
                });
                return res.status(400).json({ error: errors.join(', ') });
            }
            res.status(400).json({ error: error.message });
        }
    },

    deleteAdmin: async (req, res) => {
        try {
            const admin = await Admin.findByIdAndDelete(req.params.id);
            if (!admin) {
                return res.status(404).json({ message: "Admin not found" });
            }
            res.status(200).json({ message: "Admin deleted successfully" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    login: async (req, res) => {
        try {
            const { username, password, role } = req.body;
            const admin = await Admin.findOne({ 
                username: username, 
                password: password,
                role: role
            });

            if (!admin) {
                return res.status(401).json({ error: 'İstifadəçi adı, şifrə və ya rol yanlışdır' });
            }

            res.status(200).json(admin);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = adminController;
