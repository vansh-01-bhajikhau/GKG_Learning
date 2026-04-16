const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "upload/"); // make sure folder exists
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {

  // ✅ FIX: allow cat_pic
  if (file.fieldname === "cat_pic" || file.fieldname === "image") {
    const allowed = /jpg|jpeg|png/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());

    if (ext) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed (jpg, jpeg, png)"));
    }
  }

  else if (file.fieldname === "video") {
    const allowed = /mp4|mkv|mov/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());

    if (ext) {
      cb(null, true);
    } else {
      cb(new Error("Only video files allowed (mp4, mkv, mov)"));
    }
  }

  else {
    cb(new Error("Unknown file field: " + file.fieldname)); // helpful debug
  }

};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 200 * 1024 * 1024
  }
});

module.exports = upload;