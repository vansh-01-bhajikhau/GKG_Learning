const multer = require("multer");
const path = require("path");

// storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === "video") {
            cb(null, "upload");
        } else {
            cb(null, "upload");
        }
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// file filter
const fileFilter = (req, file, cb) => {

    if (file.fieldname === "video") {

        if (file.mimetype === "video/mp4" || file.mimetype === "video/mpeg") {
            cb(null, true);
        } else {
            cb(new Error("Only video files allowed"), false);
        }

    } else {

        if (
            file.mimetype === "image/jpeg" ||
            file.mimetype === "image/png" ||
            file.mimetype === "image/jpg"
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only images allowed"), false);
        }

    }
};

const upload1 = multer({
    storage: storage,
    fileFilter: fileFilter
});

module.exports = upload1;