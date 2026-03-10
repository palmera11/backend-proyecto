const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware.js");
const adminMiddleware = require("../middlewares/adminMiddleware.js");
const {
  getMe,
  updateMe,
  changeMyPassword,
  listUsers,
  updateUserById,
  deleteUserById,
} = require("../controllers/userController.js");

const router = express.Router();

router.get("/me", authMiddleware, getMe);
router.patch("/me", authMiddleware, updateMe);
router.patch("/me/password", authMiddleware, changeMyPassword);

router.get("/users", authMiddleware, adminMiddleware, listUsers);
router.patch("/users/:id", authMiddleware, adminMiddleware, updateUserById);
router.delete("/users/:id", authMiddleware, adminMiddleware, deleteUserById);

module.exports = router;
