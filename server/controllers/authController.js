import crypto from "node:crypto";
import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import { errorHandler } from "../utils/error.js";
import jwt from "jsonwebtoken";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const issueSession = (res, user, status = 200) => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  const token = jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: "7d" });
  const { password, ...safeUser } = user.toObject();
  return res.status(status).cookie("access_token", token, cookieOptions()).json({
    message: "Authentication successful",
    validUser: safeUser,
  });
};

export const signup = async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim().toLowerCase();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!/^[a-z0-9]{7,20}$/.test(username)) return next(errorHandler(400, "Username must be 7–20 lowercase letters or numbers."));
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) return next(errorHandler(400, "Enter a valid email address."));
    if (password.length < 8 || password.length > 128) return next(errorHandler(400, "Password must be between 8 and 128 characters."));
    const existing = await User.findOne({ $or: [{ email }, { username }] }).select("email username").lean();
    if (existing) return next(errorHandler(409, existing.email === email ? "Email is already registered." : "Username is already taken."));
    const hashedPassword = await bcryptjs.hash(password, 12);
    const user = await User.create({ username, email, password: hashedPassword });
    return res.status(201).json({ message: "Signup successful", userId: user._id });
  } catch (error) {
    if (error.code === 11000) return next(errorHandler(409, "Email or username is already registered."));
    next(error);
  }
};

export const signin = async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return next(errorHandler(400, "Email and password are required."));
    const user = await User.findOne({ email });
    if (!user || !(await bcryptjs.compare(password, user.password))) {
      return next(errorHandler(401, "Invalid email or password."));
    }
    return issueSession(res, user);
  } catch (error) { next(error); }
};


let firebaseCertificates = null;
let firebaseCertificatesExpireAt = 0;

const verifyFirebaseIdToken = async (idToken, projectId) => {
  const getSigningKey = async (header, callback) => {
    try {
      if (!firebaseCertificates || Date.now() >= firebaseCertificatesExpireAt) {
        const response = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");
        if (!response.ok) throw new Error("Unable to retrieve Firebase signing certificates.");
        firebaseCertificates = await response.json();
        const cacheControl = response.headers.get("cache-control") || "";
        const maxAge = Number(cacheControl.match(/max-age=(\d+)/)?.[1]) || 3600;
        firebaseCertificatesExpireAt = Date.now() + maxAge * 1000;
      }
      const certificate = firebaseCertificates[header.kid];
      if (!certificate) throw new Error("Unknown Firebase signing key.");
      callback(null, certificate);
    } catch (error) { callback(error); }
  };

  return new Promise((resolve, reject) => {
    jwt.verify(idToken, getSigningKey, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    }, (error, decoded) => error ? reject(error) : resolve(decoded));
  });
};

export const google = async (req, res, next) => {
  try {
    const idToken = String(req.body.idToken || "");
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (!idToken || !projectId) return next(errorHandler(503, "Google sign-in is not configured on the server."));
    if (idToken.length > 10_000) return next(errorHandler(400, "Invalid Google sign-in token."));

    const identity = await verifyFirebaseIdToken(idToken, projectId);
    if (!(identity.email_verified === true || identity.email_verified === "true") || !identity.email) return next(errorHandler(401, "Google account could not be verified."));
    const email = String(identity.email).trim().toLowerCase();
    let user = await User.findOne({ email });
    if (!user) {
      const name = String(identity.name || "Reader").trim();
      const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14) || "reader";
      let username = `${base}${crypto.randomInt(1000, 9999)}`;
      while (await User.exists({ username })) username = `${base}${crypto.randomInt(1000, 9999)}`;
      const photo = String(identity.picture || "");
      user = await User.create({
        username,
        email,
        password: await bcryptjs.hash(crypto.randomBytes(32).toString("hex"), 12),
        profilePicture: /^https:\/\//i.test(photo) ? photo : undefined,
      });
    }
    return issueSession(res, user);
  } catch (error) { next(error); }
};
