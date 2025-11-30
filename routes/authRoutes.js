const router = require("express").Router();
const {
  RegisterCtrl,
  LoginCtrl,
  verifyUserAccountCtrl,
} = require("../controllers/authController");
const {
  forgotPassword,
  changePassword,
  resetPassword,
} = require("../controllers/passwordController");
const { validate } = require("../middleware/validation");
const { verifyToken } = require("../middleware/verifyToken");

router.post("/register", validate, RegisterCtrl);
router.post("/login", validate, LoginCtrl);

// /api/auth/:userId/verify/:token
router.get("/:userId/verify/:token", verifyUserAccountCtrl);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/change-password", verifyToken, changePassword);
module.exports = router;
