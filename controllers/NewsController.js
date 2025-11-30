const { User } = require("../Models/User");
const { News, validateNews } = require("../Models/News");
const asyncHandler = require("express-async-handler");
const path = require("path");
const fs = require("fs");

exports.getAllNews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  
  const { count, rows: news } = await News.findAndCountAll({
    include: [{
      model: User,
      as: 'author',
      attributes: ['id', 'firstname', 'lastname', 'email', 'role']
    }],
    order: [["publishDate", "DESC"]],
    limit,
    offset
  });

  res.status(200).json({
    success: true,
    count: news.length,
    totalCount: count,
    currentPage: page,
    totalPages: Math.ceil(count / limit),
    data: news
  });
});

exports.getNewsById = asyncHandler(async (req, res) => {
  const news = await News.findByPk(req.params.id, {
    include: [{
      model: User,
      as: 'author',
      attributes: ['id', 'firstname', 'lastname', 'email', 'role']
    }]
  });

  if (!news) {
    return res.status(404).json({
      success: false,
      message: "News article not found"
    });
  }

  await news.increment('viewsCount');

  res.status(200).json({
    success: true,
    data: news
  });
});

exports.createNews = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can create news articles."
    });
  }

  let filePath = null;
  if (req.file) {
    filePath = `/files/${req.file.filename}`;
  }

  const newsData = {
    ...req.body,
    authorId: req.user.id,
    author: `${req.user.firstname} ${req.user.lastname}`,
    image: filePath
  };

  const { error } = validateNews(newsData);
  if (error) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../files", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }

  const news = await News.create(newsData);

  const newsWithAuthor = await News.findByPk(news.id, {
    include: [{
      model: User,
      as: 'author',
      attributes: ['id', 'firstname', 'lastname', 'email', 'role']
    }]
  });

  res.status(201).json({
    success: true,
    message: "News article created successfully",
    data: newsWithAuthor
  });
});

exports.updateNews = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can update news articles."
    });
  }

  const news = await News.findByPk(req.params.id);
  if (!news) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../files", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    
    return res.status(404).json({
      success: false,
      message: "News article not found"
    });
  }

  let filePath = news.image; 
  if (req.file) {
    filePath = `/files/${req.file.filename}`;
    
    if (news.image && news.image.startsWith('/files/')) {
      const oldFileName = path.basename(news.image);
      const oldFilePath = path.join(__dirname, "../files", oldFileName);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }
  }

  const updateData = {
    ...req.body,
    image: filePath
  };

  const { error } = validateNews(updateData);
  if (error) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../files", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }

  await news.update(updateData);

  const updatedNews = await News.findByPk(req.params.id, {
    include: [{
      model: User,
      as: 'author',
      attributes: ['id', 'firstname', 'lastname', 'email', 'role']
    }]
  });

  res.status(200).json({
    success: true,
    message: "News article updated successfully",
    data: updatedNews
  });
});

// Delete a news article (only admins can perform this action)
exports.deleteNews = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can delete news articles."
    });
  }

  // Find the news article
  const news = await News.findByPk(req.params.id);
  if (!news) {
    return res.status(404).json({
      success: false,
      message: "News article not found"
    });
  }

  // Clean up file if it exists and is a local file
  if (news.image && news.image.startsWith('/files/')) {
    const fileName = path.basename(news.image);
    const filePath = path.join(__dirname, "../files", fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  // Delete news article
  await news.destroy();

  res.status(200).json({
    success: true,
    message: "News article deleted successfully"
  });
});

// Toggle like status for a news article
exports.toggleLike = asyncHandler(async (req, res) => {
  const news = await News.findByPk(req.params.id);
  
  if (!news) {
    return res.status(404).json({
      success: false,
      message: "News article not found"
    });
  }

  // Toggle like status
  const result = news.toggleLike(req.user.id);
  await news.save();

  res.status(200).json({
    success: true,
    message: result.likes.includes(req.user.id) 
      ? "News article liked successfully" 
      : "News article unliked successfully",
    data: {
      likes: result.likes,
      likesCount: result.likesCount
    }
  });
});