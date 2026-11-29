import { Readable } from "node:stream";
import cloudinary from "../config/cloudinary.js";

/** Upload a Multer memoryStorage file using Cloudinary's authenticated server API. */
export const uploadImageToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    if (!file?.buffer?.length) {
      return reject(new Error("No image file was received by the server."));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "mern-blog",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url || !result?.public_id) {
          return reject(new Error("Cloudinary returned an incomplete upload result."));
        }
        resolve(result);
      },
    );

    Readable.from([file.buffer]).on("error", reject).pipe(uploadStream);
    uploadStream.on("error", reject);
  });
