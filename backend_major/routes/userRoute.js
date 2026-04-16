const userController = require('../controllers/userControllers');
const express = require('express');
const router = express.Router();

router.get('/alluser',userController.getAllUsers);
router.get('/allins',userController.getAllInstructor);

router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);

router.post("/forgot-password", userController.sendForgotOtp);
router.post("/verify-otp", userController.verifyOtp);
router.post("/reset-password", userController.resetPassword);

module.exports=router;