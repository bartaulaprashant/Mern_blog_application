import multer from "multer";

const storage = multer.memoryStorage();
const fileFilter = (req, file, callback) => {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  if (!allowed.has(file.mimetype)) {
    const error = new Error("Only JPEG, PNG, WebP and GIF images are allowed.");
    error.statusCode = 400;
    return callback(error);
  }
  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 10, fieldSize: 500_000 },
});

export const validateImageSignature = (req, res, next) => {
  if (!req.file) return next();
  const buffer = req.file.buffer;
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isGif = buffer.length >= 6 && ["GIF87a", "GIF89a"].includes(buffer.subarray(0, 6).toString("ascii"));
  const isWebp = buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  if (!isJpeg && !isPng && !isGif && !isWebp) return res.status(400).json({ success: false, message: "The uploaded file is not a supported image." });
  next();
};

export default upload;
