const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { User } = require("../Models/User");
const PasswordResetToken = require("../Models/PasswordResetToken");
const sendEmail = require("../utils/sendEmail");
const {
  forgotSchema,
  resetSchema,
  changeSchema,
} = require("../middleware/passwordValidation");
const { Op } = require("sequelize");

// POST /auth/forgot-password
module.exports.forgotPassword = asyncHandler(async (req, res) => {
  const { error } = forgotSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });

  const { email } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If the email exists, a reset link has been sent.",
    });
  }
  await PasswordResetToken.destroy({ where: { userId: user.id } });

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60);

  await PasswordResetToken.create({
    userId: user.id,
    token,
    expiresAt,
  });

  const link = `${process.env.CLIENT_DOMAIN}/reset-password?userId=${user.id}&token=${token}`;

  const htmlTemplate = `
    <p>لقد طلبت إعادة تعيين كلمة المرور. اضغط الرابط أدناه لإكمال العملية. الرابط صالح لساعة واحدة.</p>
    <p><a href="${link}">إعادة تعيين كلمة المرور</a></p>
    <p>إذا لم تطلب ذلك، تجاهل الرسالة.</p>
  `;

  await sendEmail(user.email, "Password Reset Request", htmlTemplate);

  return res.status(200).json({
    success: true,
    message: "If the email exists, a reset link has been sent.",
  });
});

// POST /auth/reset-password
module.exports.resetPassword = asyncHandler(async (req, res) => {
  const { error } = resetSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });

  const { userId, token, password } = req.body;
  const resetToken = await PasswordResetToken.findOne({
    where: {
      userId,
      token,
      expiresAt: { [Op.gt]: new Date() },
    },
  });

  if (!resetToken)
    return res
      .status(400)
      .json({ success: false, message: "Invalid or expired token" });

  const user = await User.findByPk(userId);
  if (!user)
    return res.status(400).json({ success: false, message: "Invalid user" });

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(password, salt);
  await user.save();

  await resetToken.destroy();
  res
    .status(200)
    .json({ success: true, message: "Password has been reset successfully" });
});

// POST /auth/change-password
module.exports.changePassword = asyncHandler(async (req, res) => {
  const { error } = changeSchema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });

  const userId = req.user.id;
  const { oldPassword, newPassword } = req.body;

  const user = await User.findByPk(userId);
  if (!user)
    return res.status(404).json({ success: false, message: "User not found" });

  const match = await bcrypt.compare(oldPassword, user.password);
  if (!match)
    return res
      .status(400)
      .json({ success: false, message: "Old password is incorrect" });

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  res
    .status(200)
    .json({ success: true, message: "Password changed successfully" });
});
