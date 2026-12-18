const express = require("express");
const multer = require("multer");
const path = require("path");
const profileRouter = express.Router();

const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData } = require("../utils/validation");

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, "..", "..", "uploads"));
  },
  filename(req, file, cb) {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, "-").toLowerCase();
    cb(null, `${req.user._id}-${timestamp}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/jpg",
    ];

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only PDF, DOC, DOCX, and JPEG files are allowed"));
    }
    cb(null, true);
  },
});

profileRouter.get("/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
     const userData = user.password ? user.toObject() : user;
    delete userData.password; // Remove the password field from the response

    res.status(200).json({ response : 'Success',message: "User Profile Fetched Successfully!",results: userData });
    // res.json({ message: "User Profile Fetched Successfully!", results: true, data: user });
  } catch (err) {
    res.status(400).json({ response : 'Error',message: "ERROR : " + err.message });
  }
});

profileRouter.patch("/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Invalid Edit Request");
    }

    const loggedInUser = req.user;

    Object.keys(req.body).forEach((key) => (loggedInUser[key] = req.body[key]));

    await loggedInUser.save();

    res.status(200).json({
      message: `${loggedInUser.firstName}, your profile updated successfuly`,
      data: loggedInUser,
    });
  } catch (err) {
    res.status(400).json({ message: "ERROR : " + err.message });
  }
});

profileRouter.post(
  "/upload-document",
  userAuth,
  upload.single("document"),
  async (req, res) => {
    try {
      if (!req.file) {
        throw new Error("Please attach a document to upload");
      }

      const loggedInUser = req.user;

      const documentRecord = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        url: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
      };

      loggedInUser.documents.push(documentRecord);
      await loggedInUser.save();

      res.status(201).json({
        response: "Success",
        message: "Document uploaded successfully",
        document: documentRecord,
      });
    } catch (err) {
      res.status(400).json({ response: "Error", message: "ERROR : " + err.message });
    }
  }
);

module.exports = profileRouter;
