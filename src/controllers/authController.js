const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.js");

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  secondName: user.secondName,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

const signAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });

const signRefreshToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

const register = async (req, res, next) => {
  try {
    const { name, secondName, email, password, repeatPassword, phone } = req.body;

    if (
      !name ||
      !secondName ||
      !email ||
      !password ||
      !repeatPassword ||
      !phone
    ) {
      return res.status(400).json({
        message: "Todos los campos son obligatorios",
      });
    }

    if (password !== repeatPassword) {
      return res.status(400).json({
        message: "Las contraseñas no coinciden",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        message: "El email ya está registrado",
      });
    }

    const user = await User.create({
      name,
      secondName,
      email: normalizedEmail,
      password,
      phone: String(phone),
    });

    res.status(201).json({
      message: "Usuario registrado correctamente",
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email y password obligatorios",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        message: "Usuario o contrasena incorrectos",
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        message: "Usuario o contrasena incorrectos",
      });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    res.status(200).json({
      accessToken,
      refreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token requerido" });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Usuario no autorizado" });
    }

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);

    res.status(200).json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(403).json({ message: "Refresh token invalido" });
    }
    next(error);
  }
};

const getSession = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.status(200).json({ authenticated: true, user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

const logout = async (_req, res) => {
  res.status(200).json({ message: "Sesion cerrada" });
};

module.exports = { register, login, refresh, getSession, logout };
