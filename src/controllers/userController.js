const User = require("../models/user.js");

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  secondName: user.secondName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.status(200).json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const { name, secondName, email, phone } = req.body;
    if (!name || !secondName || !email || !phone) {
      return res.status(400).json({ message: "Campos obligatorios incompletos" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const duplicateEmail = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user.id },
    });
    if (duplicateEmail) {
      return res.status(400).json({ message: "El email ya esta registrado" });
    }

    user.name = name;
    user.secondName = secondName;
    user.email = normalizedEmail;
    user.phone = String(phone);
    await user.save();

    res.status(200).json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};

const changeMyPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, repeatPassword } = req.body;
    if (!currentPassword || !newPassword || !repeatPassword) {
      return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }
    if (newPassword !== repeatPassword) {
      return res.status(400).json({ message: "Las contrasenas no coinciden" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const isCurrentValid = await user.comparePassword(currentPassword);
    if (!isCurrentValid) {
      return res.status(401).json({ message: "Contrasena actual incorrecta" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: "Contrasena actualizada correctamente" });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users.map(sanitizeUser));
  } catch (error) {
    next(error);
  }
};

const updateUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, secondName, email, phone, role, password } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      const duplicateEmail = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (duplicateEmail) {
        return res.status(400).json({ message: "El email ya esta registrado" });
      }
      user.email = normalizedEmail;
    }

    if (name) user.name = name;
    if (secondName) user.secondName = secondName;
    if (phone) user.phone = String(phone);
    if (role) user.role = role;
    if (password) user.password = password;

    await user.save();

    res.status(200).json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};

const deleteUserById = async (req, res, next) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.status(200).json({ message: "Usuario eliminado" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMe,
  updateMe,
  changeMyPassword,
  listUsers,
  updateUserById,
  deleteUserById,
};
