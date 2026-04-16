const userService = require('../services/userService')
const User = require('../models/userModel')
const nodemailer = require("nodemailer")
const otpGenerator = require("otp-generator")

let otpStore = {}

// ---------------- REGISTER ----------------
const registerUser = async (req,res) => {
    try{
        console.log(req.body);
        const user = new User(req.body);
        await user.save();

        res.status(201).json({
            message: "User Registered Successfully",
            user
        });

    }
    catch(error){
        res.status(400).json({
            message:error.message
        });
    }
};

// ---------------- GET INSTRUCTORS ----------------
const getAllInstructor = async (req, res) => {
  try {
    const instructors = await User.find({ role: "instructor" });

    if (!instructors || instructors.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No instructors found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Instructor list fetched successfully",
      count: instructors.length,
      data: instructors
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// ---------------- GET USERS ----------------
const getAllUsers = async(req,res) => {
    try{
        const all = await userService.get();
        res.status(200).json({message:"All Users",data:all})
    }catch(err){
        res.status(500).json({message:err.message})
    }
}

// ---------------- LOGIN ----------------
const loginUser = async (req, res) => {
  try {

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (password != user.password) {
      return res.status(401).json({
        message: "Invalid password"
      });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        mobileno: user.mobileno
      }
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// ================= FORGOT PASSWORD OTP =================

// SEND OTP
const sendForgotOtp = async (req,res) => {

    try{

        const {email} = req.body

        const user = await User.findOne({email})

        if(!user){
            return res.json({
                status:false,
                message:"Email not registered"
            })
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

        otpStore[email] = {
            otp:otp,
            expiry:Date.now() + 300000
        }

        const transporter = nodemailer.createTransport({
            service:"gmail",
            auth:{
                user:"vanshbhajikhau90@gmail.com",
                pass:"jbruhiugwnyrpbik"
            }
        })

        const mailOptions = {
            from:"vanshbhajikhau90@gmail.com",
            to:email,
            subject:"Password Reset OTP",
            text:`Your OTP is ${otp}`
        }

        await transporter.sendMail(mailOptions)

        res.json({
            status:true,
            message:"OTP sent to email"
        })

    }
    catch(err){
        res.status(500).json({message:err.message})
    }

}


// VERIFY OTP
const verifyOtp = (req,res) => {

    const {email,otp} = req.body

    const data = otpStore[email]

    if(!data){
        return res.json({
            status:false,
            message:"OTP not found"
        })
    }

    if(data.otp == otp && data.expiry > Date.now()){
        return res.json({
            status:true,
            message:"OTP verified"
        })
    }

    res.json({
        status:false,
        message:"Invalid or expired OTP"
    })

}


// RESET PASSWORD
const resetPassword = async(req,res) => {

    try{

        const {email,newPassword} = req.body

        await User.updateOne(
            {email:email},
            {$set:{password:newPassword}}
        )

        delete otpStore[email]

        res.json({
            status:true,
            message:"Password updated successfully"
        })

    }
    catch(err){
        res.status(500).json({message:err.message})
    }

}


module.exports = {
    registerUser,
    getAllUsers,
    loginUser,
    getAllInstructor,
    sendForgotOtp,
    verifyOtp,
    resetPassword
}