const { Event, validateEvent } = require("../Models/Event");
const asyncHandler = require("express-async-handler");
const { Op } = require("sequelize");
const path = require("path");
const fs = require("fs");

// Get all events (public access)
exports.getAllEvents = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  
  const { count, rows: events } = await Event.findAndCountAll({
    order: [["startAt", "ASC"]],
    limit,
    offset
  });

  res.status(200).json({
    success: true,
    count: events.length,
    totalCount: count,
    currentPage: page,
    totalPages: Math.ceil(count / limit),
    data: events
  });
});

// Get single event by ID (public access)
exports.getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findByPk(req.params.id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found"
    });
  }

  res.status(200).json({
    success: true,
    data: event
  });
});
exports.getUpcomingEvents = asyncHandler(async (req, res) => {
  const now = new Date();
  const events = await Event.findAll({
    where: {
      startAt: {
        [Op.gte]: now
      }
    },
    order: [["startAt", "ASC"]]
  });

  res.status(200).json({
    success: true,
    count: events.length,
    data: events
  });
});
exports.createEvent = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can create events."
    });
  }
  let imagePath = null;
  if (req.file) {
    imagePath = `/images/${req.file.filename}`;
  }  const eventData = {
    ...req.body,
    image: imagePath
  };
  const { error } = validateEvent(eventData);
  if (error) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  const event = await Event.create(eventData);
  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event
  });
});
exports.updateEvent = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can update events."
    });
  }
  const event = await Event.findByPk(req.params.id);
  if (!event) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    return res.status(404).json({
      success: false,
      message: "Event not found"
    });
  }
  let imagePath = event.image; 
  if (req.file) {
    imagePath = `/images/${req.file.filename}`;
        if (event.image && event.image.startsWith('/images/')) {
      const oldFileName = path.basename(event.image);
      const oldFilePath = path.join(__dirname, "../images", oldFileName);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }
  }
  const updateData = {
    ...req.body,
    image: imagePath
  };
  const { error } = validateEvent(updateData);
  if (error) {
    if (req.file) {
      const fullPath = path.join(__dirname, "../images", req.file.filename);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  await event.update(updateData);
  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event
  });
});
exports.deleteEvent = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only admins can delete events."
    });
  }
  const event = await Event.findByPk(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found"
    });
  }
  if (event.image && event.image.startsWith('/images/')) {
    const fileName = path.basename(event.image);
    const filePath = path.join(__dirname, "../images", fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  await event.destroy();
  res.status(204).json({
    success: true,
    message: "Event deleted successfully"
  });
});