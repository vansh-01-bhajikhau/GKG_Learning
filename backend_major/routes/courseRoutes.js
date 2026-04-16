const express = require("express");
const router = express.Router();

const courseController = require("../controllers/courseController");
const upload = require('../middleware/upload')


// ==============================
// Course Routes
// ==============================

// Add Course (Protected)
router.post(
    "/add",
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "video", maxCount: 1 }
    ]),
    courseController.addCourse
);

// Get All Courses (Public)
router.get("/all", courseController.getAllCourses);
router.get("/getcat/:id", courseController.getCourseCatById);


// Get Course By ID (Public)
router.get("/get/:id", courseController.getCourseById);

// Update Course (Protected)
router.put("/update/:id", upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 }
]), courseController.updateCourse);

// Delete Course (Protected)
router.delete("/delete/:id", courseController.deleteCourse);

// Publish / Unpublish (Protected)
router.patch("/publish/:id", courseController.togglePublish);

module.exports = router;