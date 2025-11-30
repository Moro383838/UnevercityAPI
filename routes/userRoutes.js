const express = require("express");
const {
  getAllUsers,
  UpdateUserCtrl,
  getUserById,
  deleteUser,
  profilePhotoUploadCtrl,
  getProfile,
  getUsersStatistics,
} = require("../controllers/userController");
const router = express.Router();
const {
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
  verifyToken,
} = require("../middleware/verifyToken");
const { photoupload } = require("../middleware/photoupload");

// /api/users
router.get("/", verifyTokenAndAdmin, getAllUsers);
// /api/users/profile
router.get("/profile", verifyToken, getProfile);

router
  .route("/profile/profile-photo-upload")
  .post(verifyToken, photoupload.single("image"), profilePhotoUploadCtrl);
router.get("/statistics/users", verifyTokenAndAdmin, getUsersStatistics);

// /api/users/:id
router
  .route("/:id")
  .put(verifyTokenAndAuthorization, UpdateUserCtrl)
  .get(verifyTokenAndAdmin, getUserById)
  .delete(verifyTokenAndAuthorization, deleteUser);

module.exports = router;
