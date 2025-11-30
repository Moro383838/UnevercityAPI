const { User, validateUpdateUser } = require("../Models/User");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");
// ================================
// Get Profile
// ================================
module.exports.CreateUser = asyncHandler(async (req, res) => {
  const { error } = validateRegisterUser(req.body);
  if (error){
    return res.status(400).json({ message: error.details[0].message });
  }
  const user = await User.findOne({ where: { email: req.body.email } });
  if (user)
    return res.status(400).json({ message: "User already exists" });
  const salt = await bcrypt.genSalt(10);
  req.body.password = await bcrypt.hash(req.body.password, salt);
  const newUser = await User.create({
    ...req.body, isAccountVerified: true
  });
  const token = newUser.generateToken();
  res.status(201).json({ message: "User created successfully" });
});
module.exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ["password"] },
  });
  if (!user) return res.status(404).json({ message: "User not found" });

  res.status(200).json(user);
});
// ================================
// Update User
// ================================
module.exports.UpdateUserCtrl = asyncHandler(async (req, res) => {
  const { error } = validateUpdateUser(req.body);
  if (error) 
    return res.status(400).json({ message: error.details[0].message });
  let user = await User.findAll({ where: { email: req.body.email } });
  if(!user) return res.status(404).json({ message: "User not found" });
  if(user.role!=="admin"&&user.id!==req.user.id) return res.status(403).json({ message: "Forbidden" });
  if (req.body.password) {
    const salt = await bcrypt.genSalt(10);
    req.body.password = await bcrypt.hash(req.body.password, salt);
  }
  await User.update(req.body, { where: { id: req.params.id } });

  res.status(200).json({ message: "User updated successfully" });
});

// ================================
// Get State
// ================================
module.exports.getUsersStatistics = asyncHandler(async (req, res) => {
  const usersByRole = await User.findAll({
    attributes: [
      "role",
      [sequelize.fn("COUNT", sequelize.col("id")), "count"]
    ],
    group: ["role"]
  });
  const usersByVerification = await User.findAll({
    attributes: [
      "isAccountVerified",
      [sequelize.fn("COUNT", sequelize.col("id")), "count"]
    ],
    group: ["isAccountVerified"]
  });
  const usersByStatus = await User.findAll({
    attributes: [
      "status",
      [sequelize.fn("COUNT", sequelize.col("id")), "count"]
    ],
    group: ["status"]
  });
  res.status(200).json({
    usersByRole,
    usersByVerification,
    usersByStatus
  });
});
// ================================
// Get All Users
// ================================
module.exports.getAllUsers = asyncHandler(async (req, res) => {
  const page = req.query.pagenum;
  const limit = 5;
  if (page) {
    const offset = (page - 1) * limit;
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      limit,
      offset,
    });
    return res.status(200).json(users);
  }

  const users = await User.findAll({
    attributes: { exclude: ["password"] },
  });
  res.status(200).json(users);
});
// =============================
// Get User By ID
// ================================
module.exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ["password"] },
  });
  if (!user) return res.status(404).json({ message: "user not found" });
  res.status(200).json(user);
});
// ================================
// Delete User
// ================================
module.exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: "user not found" });
  if (user.profilePhoto) {
    const filePath = path.join(__dirname, "../images", path.basename(user.profilePhoto));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  await user.destroy();
  res.status(200).json({ message: "user deleted successfully" });
});

// ================================
// Upload Profile Photo 
// ================================
module.exports.profilePhotoUploadCtrl = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file provided" });
  }
  const user = await User.findByPk(req.user.id);
  if (user.profilePhoto) {
    const oldPath = path.join(__dirname, "../images", path.basename(user.profilePhoto));
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  const imageUrl = `/images/${req.file.filename}`;
  user.profilePhoto = imageUrl;
  await user.save();
  res.status(200).json({
    message: "Profile photo uploaded successfully",
    profilePhoto: imageUrl,
  });
});
