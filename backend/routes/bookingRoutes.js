const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getReceivedBookings,
  updateBookingStatus,
} = require("../controllers/bookingController");
const { protect } = require("../middleware/auth");

router.post("/", protect, createBooking);
router.get("/mine", protect, getMyBookings);
router.get("/received", protect, getReceivedBookings);
router.put("/:id/status", protect, updateBookingStatus);

module.exports = router;
