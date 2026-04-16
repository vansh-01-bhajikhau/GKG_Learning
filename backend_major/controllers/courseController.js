const Course = require("../models/courseModel");

// ==============================
// Create Course
// ==============================
// controllers/courseController.js
exports.addCourse = async (req, res) => {
  try {

    console.log(req.files);

    const image = req.files?.image
      ? req.files.image[0].filename
      : "no-image.jpg";


    const video = req.files?.video
      ? req.files.video[0].filename
      : "";

    const course = await Course.create({
      title: req.body.title,
      description: req.body.description,
      price: req.body.price || 0,
      instructor: req.body.instructor,
      category: req.body.category,
      level: req.body.level || "beginner",
      isPublished: req.body.isPublished || false,
      image: image,
      video: video
    });

    res.status(201).json({
      success: true,
      message: "Course added successfully",
      data: course
    });

  } catch (error) {

    res.status(400).json({
      success: false,
      message: error.message
    });

  }
};

// ==============================
// Get All Courses
// ==============================
exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("instructor", "username email")
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==============================
// Get Course By ID
// ==============================
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "username email")
      .populate("category", "name");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid course ID",
    });
  }
};


exports.getCourseCatById = async (req, res) => {
  try {
    const course = await Course.find({category:req.params.id})
      .populate("instructor", "username email")
      .populate("category", "name");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid course ID",
    });
  }
};

// ==============================
// Update Course
// ==============================
exports.updateCourse = async (req, res) => {
  try {
    console.log("BODY =>", req.body);
    console.log("FILES =>", req.files);

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // ✅ Handle image
    let image = course.image;
    if (req.files?.image) {
      image = req.files.image[0].filename;
    }

    // ✅ Handle video
    let video = course.video;
    if (req.files?.video) {
      video = req.files.video[0].filename;
    }

    // ✅ Update data
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        description: req.body.description,
        price: req.body.price,
        instructor: req.body.instructor,
        category: req.body.category,
        level: req.body.level,
        image: image,
        video: video
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: updatedCourse,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
// ==============================
// Delete Course
// ==============================
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid course ID",
    });
  }
};

// ==============================
// Publish / Unpublish
// ==============================
exports.togglePublish = async (req, res) => {
  try {
    const { isPublished } = req.body;

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { isPublished },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Course ${isPublished ? "published" : "unpublished"} successfully`,
      data: course,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};