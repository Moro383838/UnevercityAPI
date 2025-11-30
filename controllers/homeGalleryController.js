const { HomeGallery, validateGalleryItem } = require("../Models/HomeGallery");
const asyncHandler = require("express-async-handler");
const path = require("path");
const fs = require("fs");

exports.getAllGalleryItems = asyncHandler(async (req, res) => {
  const galleryItems = await HomeGallery.findAll({
    order: [["createdAt", "DESC"]]
  });

  res.status(200).json({
    success: true,
    count: galleryItems.length,
    data: galleryItems
  });
});
exports.getGalleryItemById = asyncHandler(async (req, res) => {
  const galleryItem = await HomeGallery.findByPk(req.params.id);

  if (!galleryItem) {
    return res.status(404).json({
      success: false,
      message: "Gallery item not found"
    });
  }

  res.status(200).json({
    success: true,
    data: galleryItem
  });
});
exports.createGalleryItem = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can create gallery items."
    });
  }
  let imagePath = null;
  let publicId = null;
  
  if (req.file) {
    imagePath = `/images/${req.file.filename}`;
    publicId = req.file.filename;
  } else {
    return res.status(400).json({
      success: false,
      message: "Image is required"
    });
  }
  const { error } = validateGalleryItem({
    title: req.body.title,
    imageUrl: imagePath,
    publicId: publicId
  });
  
  if (error) {
    const filePath = path.join(__dirname, "../images", req.file.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }

  const galleryItem = await HomeGallery.create({
    title: req.body.title,
    imageUrl: imagePath,
    publicId: publicId
  });

  res.status(201).json({
    success: true,
    message: "Gallery item created successfully",
    data: galleryItem
  });
});
exports.updateGalleryItem = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can update gallery items."
    });
  }

  const galleryItem = await HomeGallery.findByPk(req.params.id);
  if (!galleryItem) {
    if (req.file) {
      const filePath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    return res.status(404).json({
      success: false,
      message: "Gallery item not found"
    });
  }

  let imagePath = galleryItem.imageUrl; 
  let publicId = galleryItem.publicId; 
  
  if (req.file) {
    imagePath = `/images/${req.file.filename}`;
    publicId = req.file.filename;
    
    if (galleryItem.imageUrl && galleryItem.imageUrl.startsWith('/images/')) {
      const oldFilePath = path.join(__dirname, "../images", galleryItem.publicId);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }
  }

  const { error } = validateGalleryItem({
    title: req.body.title || galleryItem.title,
    imageUrl: imagePath,
    publicId: publicId
  });
  
  if (error) {
    if (req.file) {
      const filePath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  await galleryItem.update({
    title: req.body.title || galleryItem.title,
    imageUrl: imagePath,
    publicId: publicId
  });

  res.status(200).json({
    success: true,
    message: "Gallery item updated successfully",
    data: galleryItem
  });
});

exports.deleteGalleryItem = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can delete gallery items."
    });
  }

  const galleryItem = await HomeGallery.findByPk(req.params.id);
  if (!galleryItem) {
    return res.status(404).json({
      success: false,
      message: "Gallery item not found"
    });
  }

  if (galleryItem.imageUrl && galleryItem.imageUrl.startsWith('/images/')) {
    const filePath = path.join(__dirname, "../images", galleryItem.publicId);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  await galleryItem.destroy();

  res.status(200).json({
    success: true,
    message: "Gallery item deleted successfully"
  });
});