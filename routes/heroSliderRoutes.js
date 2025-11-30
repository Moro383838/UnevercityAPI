const express = require("express");
const router = express.Router();
const {
  getAllHeroSliders,
  getActiveHeroSliders,
  getHeroSliderById,
  createHeroSlider,
  updateHeroSlider,
  deleteHeroSlider,
} = require("../controllers/heroSliderController");
const { verifyToken } = require("../middleware/verifyToken");
const { photoupload } = require("../middleware/photoupload");

router
  .route("/")
  .get(getAllHeroSliders)
  .post(verifyToken, photoupload.single("image"), createHeroSlider);

router.route("/active").get(getActiveHeroSliders);

router
  .route("/:id")
  .get(getHeroSliderById)
  .put(verifyToken, photoupload.single("image"), updateHeroSlider)
  .delete(verifyToken, deleteHeroSlider);

module.exports = router;
