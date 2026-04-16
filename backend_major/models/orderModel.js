const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
    required: true
  },

  courses: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "courses"
    }
  ],

  totalAmount: {
    type: Number,
    required: true
  },

  paymentMode: {
    type: String,
    required: true
  }

}, { timestamps: true });

module.exports = mongoose.model("orders", OrderSchema);