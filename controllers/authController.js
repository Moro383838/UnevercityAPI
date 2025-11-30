const {
  User,
  validateRegisterUser,
  validateUpdateUser,
  validateLoginUser,
} = require("../Models/User");
const VerificationToken = require("../Models/VerificationToken");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const asyncHandler = require("express-async-handler");
const sendEmail = require("../utils/sendEmail");
module.exports.RegisterCtrl = asyncHandler(async (req, res) => {
  const { error } = validateRegisterUser(req.body);

  if (error) return res.status(400).json({ message: error.details[0].message });

  let user = await User.findOne({ where: { email: req.body.email } });

  if (user) return res.status(400).json({ message: "Email is already used" });

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(req.body.password, salt);
  user = await User.create({
    firstname: req.body.firstname,
    nationalId: req.body.nationalId,
    lastname: req.body.lastname,
    email: req.body.email,
    phone: req.body.phone,
    password: hashedPassword,
    role: "client", 
  });

  const verificationToken = await VerificationToken.create({
    userId: user.id,
    token: crypto.randomBytes(32).toString("hex"),
  });

  const link = `${process.env.CLIENT_DOMAIN}/verify-email?userId=${user.id}&token=${verificationToken.token}`;

  const htmlTemplate = `
  <div>
    <p>Click the link below to verify your email:</p>
    <a href="${link}">Verify Email</a>
  </div>`;

  await sendEmail(user.email, "Verify Your Email", htmlTemplate);

  res.status(201).json({
    message: "Verification email sent. Please check your inbox.",
  });
});

module.exports.LoginCtrl = asyncHandler(async (req, res) => {
  const { error } = validateLoginUser(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const user = await User.findOne({ where: { email: req.body.email } });
  if (!user) return res.status(400).json({ message: "User not found" });

  const match = await bcrypt.compare(req.body.password, user.password);
  if (!match)
    return res.status(400).json({ message: "Invalid email or password" });

  if (!user.isAccountVerified) {
    let verificationToken = await VerificationToken.findOne({
      where: { userId: user.id },
    });

    if (!verificationToken) {
      verificationToken = await VerificationToken.create({
        userId: user.id,
        token: crypto.randomBytes(32).toString("hex"),
      });
    }

    const link = `${process.env.CLIENT_DOMAIN}/verify-email?userId=${user.id}&token=${verificationToken.token}`;

    const htmlTemplate = `
    <div>
      <p>Please verify your email:</p>
      <a href="${link}">Verify</a>
    </div>`;

    await sendEmail(user.email, "Verify Your Email", htmlTemplate);

    return res
      .status(403)
      .json({ message: "Email not verified. Verification link sent." });
  }

  const token = user.generateToken();
  const { password, ...data } = user.toJSON();

  res.status(200).json({ ...data, token });
});

module.exports.verifyUserAccountCtrl = asyncHandler(async (req, res) => {
  const { userId, token } = req.params;

  const user = await User.findByPk(userId);
  if (!user) return res.status(400).json({ message: "Invalid link" });

  const verificationToken = await VerificationToken.findOne({
    where: { userId: user.id, token },
  });

  if (!verificationToken)
    return res.status(400).json({ message: "Invalid or expired token" });

  user.isAccountVerified = true;
  await user.save();

  await verificationToken.destroy();

  res.status(200).json({ message: "Your account has been verified" });
});
