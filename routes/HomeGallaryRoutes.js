const express = require("express");
const router = express.Router();
const { 
  getAllGalleryItems,
  getGalleryItemById,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem
} = require("../controllers/homeGalleryController");
const { verifyToken } = require("../middleware/verifyToken");
const { photoupload } = require("../middleware/photoupload");

router.route("/")
  .get(getAllGalleryItems)
  .post(verifyToken, photoupload.single("image"), createGalleryItem);

router.route("/:id")
  .put(verifyToken, photoupload.single("image"), updateGalleryItem)
  .delete(verifyToken, deleteGalleryItem)
  .get(getGalleryItemById);
;

module.exports = router;