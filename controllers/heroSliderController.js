const { HeroSlider, validateHeroSlider } = require("../Models/HeroSlider");
const asyncHandler = require("express-async-handler");
const path = require("path");
const fs = require("fs");

exports.getAllHeroSliders = asyncHandler(async (req, res) => {
  const heroSliders = await HeroSlider.findAll({
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    success: true,
    count: heroSliders.length,
    data: heroSliders,
  });
});

exports.getActiveHeroSliders = asyncHandler(async (req, res) => {
  const heroSliders = await HeroSlider.findAll({
    where: { active: true },
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json({
    success: true,
    count: heroSliders.length,
    data: heroSliders,
  });
});

exports.getHeroSliderById = asyncHandler(async (req, res) => {
  const heroSlider = await HeroSlider.findByPk(req.params.id);

  if (!heroSlider) {
    return res.status(404).json({
      success: false,
      message: "Hero slider not found",
    });
  }

  res.status(200).json({
    success: true,
    data: heroSlider,
  });
});

exports.createHeroSlider = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can create hero sliders.",
    });
  }
  let imagePath = null;
  if (req.file) {
    imagePath = `/images/${req.file.filename}`;
  }
  const heroSliderData = {
    ...req.body,
    image: imagePath,
  };
  const { error } = validateHeroSlider(heroSliderData);
  if (error) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
    });
  }
  const heroSlider = await HeroSlider.create(heroSliderData);
  res.status(201).json({
    success: true,
    message: "Hero slider created successfully",
    data: heroSlider,
  });
});
exports.updateHeroSlider = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can update hero sliders.",
    });
  }
  const heroSlider = await HeroSlider.findByPk(req.params.id);
  if (!heroSlider) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    return res.status(404).json({
      success: false,
      message: "Hero slider not found",
    });
  }
  let imagePath = heroSlider.image;
  if (req.file) {
    imagePath = `/images/${req.file.filename}`;

    if (heroSlider.image && heroSlider.image.startsWith("/images/")) {
      const oldFileName = path.basename(heroSlider.image);
      const oldFilePath = path.join(__dirname, "../images", oldFileName);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }
  }
  const updateData = {
    ...req.body,
    image: imagePath,
  };
  const { error } = validateHeroSlider(updateData);
  if (error) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    return res.status(400).json({
      success: false,
      message: error.details[0].message,
    });
  }
  await heroSlider.update(updateData);
  res.status(200).json({
    success: true,
    message: "Hero slider updated successfully",
    data: heroSlider,
  });
});
exports.deleteHeroSlider = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can delete hero sliders.",
    });
  }
  const heroSlider = await HeroSlider.findByPk(req.params.id);
  if (!heroSlider) {
    return res.status(404).json({
      success: false,
      message: "Hero slider not found",
    });
  }
  if (heroSlider.image && heroSlider.image.startsWith("/images/")) {
    const fileName = path.basename(heroSlider.image);
    const filePath = path.join(__dirname, "../images", fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  await heroSlider.destroy();
  res.status(200).json({
    success: true,
    message: "Hero slider deleted successfully",
  });
});
