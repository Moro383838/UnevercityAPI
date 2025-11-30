const express = require("express");
const router = express.Router();
const {
  getAllEvents,
  getEventById,
  getUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");
const { verifyToken } = require("../middleware/verifyToken");
const { photoupload } = require("../middleware/photoupload");

router
  .route("/")
  .get(getAllEvents)
  .post(verifyToken, photoupload.single("image"), createEvent);

router.route("/upcoming").get(getUpcomingEvents);

router
  .route("/:id")
  .get(getEventById)
  .put(verifyToken, photoupload.single("image"), updateEvent)
  .delete(verifyToken, deleteEvent);

module.exports = router;
