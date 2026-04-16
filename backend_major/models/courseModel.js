const mongoose = require('mongoose');
const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: String,
        price: {
            type: Number,
            default: 0,
        },
        thumbnail: String,
        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: true,
        },
        category: {
             type: mongoose.Schema.Types.ObjectId,
            ref: "categories",
            required: true,
        },
        image: {
            type: String,
             default: 'no-image.jpg',
        },
         video: {
            type: String,
             default: '',
        },

        level: {
            type: String,
            enum: ["beginner", "intermediate", "advanced"],
            default: "beginner",
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("courses", courseSchema);