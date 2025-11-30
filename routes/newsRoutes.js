const express = require("express");
const router = express.Router();
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
  toggleLike,
} = require("../controllers/NewsController");
const { verifyToken } = require("../middleware/verifyToken");
const { fileUpload } = require("../middleware/fileUpload");

router
  .route("/")
  .get(getAllNews)
  .post(verifyToken, fileUpload.single("file"), createNews);

router
  .route("/:id")
  .get(getNewsById)
  .put(verifyToken, fileUpload.single("file"), updateNews)
  .delete(verifyToken, deleteNews);

router.route("/:id/like").post(verifyToken, toggleLike);

module.exports = router;
