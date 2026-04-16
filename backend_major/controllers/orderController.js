const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');

// Place Order
exports.placeOrder = async (req, res) => {

  try {

    const { userId, courses, totalAmount, paymentMode } = req.body;

    // 🔴 Prevent undefined error
    if (!courses || courses.length === 0) {
      return res.status(400).json({ message: "No courses selected" });
    }

    const newOrder = new Order({
      userId,
      courses,
      totalAmount,
      paymentMode
    });

    await newOrder.save();

    res.json({
      message: "Order placed successfully",
      order: newOrder
    });

  } catch (err) {

    console.log(err);
    res.status(500).json({ error: err.message });

  }

};
// Get Orders by User
exports.getUserOrders = async (req,res) => {

  try {

    const orders = await Order.find({ userId: req.params.userId })
    .populate("courses");

    res.json({
      success: true,
      orders: orders
    });

  } catch(err) {

    res.status(500).json({
      success:false,
      error: err.message
    });

  }

};
exports.getAllOrders = async (req, res) => {

  try {

    const orders = await Order.find()
      .populate("userId", "username email")   // get user name
      .populate("courses", "title price"); // get course title

    res.json({
      orders: orders
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Error fetching orders"
    });

  }

};