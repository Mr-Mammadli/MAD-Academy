const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true 
    },
    password: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true 
    },
    role: {
        type: String,
        default: 'admin'
    },
    name: {
        type: String,
        default: ''
    },
    lastName: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    img: {
        type: String,
        default: ''
    }
    
}, {
    timestamps: true 
});

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;
