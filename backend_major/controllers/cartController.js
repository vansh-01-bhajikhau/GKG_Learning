const Cart = require('../models/cartModel');
const Course = require('../models/courseModel')
// Get cart
exports.getCart = async (req, res) => {
  try {

    const cart = await Cart.findOne({ userId: req.params.userId })
      .populate({
        path: 'course.courseId',
        populate: {
          path: 'instructor',
          select: 'username email'   // fields you want
        }
      });

    res.json(cart);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add course to cart
exports.addToCart = async (req,res)=>{
  try{

    const {userId,courseId} = req.body

    let cart = await Cart.findOne({userId})

    if(cart){

      const index = cart.course.findIndex(
        c => c.courseId.toString() === courseId
      )

      if(index === -1){
        cart.course.push({courseId})
      }

    }else{

      cart = new Cart({
        userId:userId,
        course:[{courseId}]
      })

    }

    await cart.save()

    res.json({
      message:"Course added to cart",
      cart
    })

  }catch(err){
    console.log(err)
    res.status(500).json({error:err.message})
  }
}


// Remove course
exports.removeFromCart = async (req,res)=>{
  try{

    const {userId,courseId} = req.body

    const cart = await Cart.findOne({userId})

    cart.course = cart.course.filter(
      c => c.courseId.toString() !== courseId
    )

    await cart.save()

    res.json(cart)

  }catch(err){
    res.status(500).json({error:err.message})
  }
}

exports.clearCart = async (req, res) => {
  try {

    const userId = req.params.userId;

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Clear courses
    cart.course = [];

    await cart.save();

    res.json({
      message: "Cart cleared successfully"
    });

  } catch (err) {

    console.log(err);
    res.status(500).json({
      error: err.message
    });

  }
};