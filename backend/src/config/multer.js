const multer = require("multer");
const path   = require("path");
const fs     = require("fs");
const { v4: uuidv4 } = require("uuid");

const ensure = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };

const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), process.env.UPLOAD_DIR||"uploads", "products");
    ensure(dir); cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `product_${uuidv4()}${ext}`);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), process.env.UPLOAD_DIR||"uploads", "avatars");
    ensure(dir); cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `avatar_${uuidv4()}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  const allowed = (process.env.ALLOWED_IMAGE_TYPES||"image/jpeg,image/jpg,image/png,image/webp").split(",");
  allowed.includes(file.mimetype) ? cb(null,true) : cb(new Error("Invalid file type"),false);
};

const MAX = parseInt(process.env.MAX_FILE_SIZE)||5*1024*1024;

const uploadProduct = multer({ storage:productStorage, fileFilter:imageFilter, limits:{ fileSize:MAX, files:6 } });
const uploadAvatar  = multer({ storage:avatarStorage,  fileFilter:imageFilter, limits:{ fileSize:2*1024*1024, files:1 } });

module.exports = { uploadProduct, uploadAvatar };
