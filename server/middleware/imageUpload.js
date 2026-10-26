import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { fileURLToPath } from "node:url";
import { AppError } from "../utils/AppError.js";

const uploadRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads");
const makeStorage = (folder) => multer.diskStorage({
  destination: async (_req, _file, callback) => { const directory = path.join(uploadRoot, folder); await fs.mkdir(directory, { recursive: true }); callback(null, directory); },
  filename: (_req, file, callback) => { const extension = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[file.mimetype]; callback(null, `${crypto.randomUUID()}${extension}`); }
});
const imageFilter = (_req, file, callback) => callback(["image/jpeg", "image/png", "image/webp"].includes(file.mimetype) ? null : new AppError("Only JPG, PNG, and WebP images are supported", 422), true);

export const communityImageUpload = multer({ storage: makeStorage("community"), fileFilter: imageFilter, limits: { files: 4, fileSize: 5 * 1024 * 1024 } });
export const coverImageUpload = multer({ storage: makeStorage("covers"), fileFilter: imageFilter, limits: { files: 1, fileSize: 8 * 1024 * 1024 } });

const signatureIsValid = (buffer, mimetype) => {
  if (mimetype === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimetype === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimetype === "image/webp") return buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP";
  return false;
};

export const removeUploadedFiles = async (files = []) => Promise.all(files.map((file) => fs.unlink(file.path).catch(() => undefined)));
export const removeStoredImages = async (urls = [], folder) => Promise.all(urls.filter((url) => typeof url === "string" && url.startsWith(`/uploads/${folder}/`)).map((url) => fs.unlink(path.join(uploadRoot, folder, path.basename(url))).catch(() => undefined)));
export const validateUploadedImages = (maxTotalBytes) => async (req, _res, next) => {
  const files = req.files || (req.file ? [req.file] : []);
  try {
    if (files.reduce((total, file) => total + file.size, 0) > maxTotalBytes) throw new AppError("The combined image upload is too large", 422);
    for (const file of files) {
      const buffer = await fs.readFile(file.path);
      if (!signatureIsValid(buffer, file.mimetype)) throw new AppError("One or more files are not valid images", 422);
    }
    next();
  } catch (error) {
    await removeUploadedFiles(files);
    next(error);
  }
};
