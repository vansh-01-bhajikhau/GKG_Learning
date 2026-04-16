const mongoose = require('mongoose');

const CartSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: [
        {
            courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'courses', required: true }
        }
    ],
}, { timestamps: true });

module.exports = mongoose.model('Cart', CartSchema);