const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware.js");
const {
  register,
  login,
  refresh,
  getSession,
  logout,
} = require("../controllers/authController.js");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/session", authMiddleware, getSession);

module.exports = router;
