const Booking = require("../models/Booking");
const Property = require("../models/Property");

// @route POST /api/bookings  (auth required)
const createBooking = async (req, res) => {
  try {
    const { propertyId, moveInDate, message } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    if (!property.isAvailable || property.status !== "approved") {
      return res.status(400).json({ message: "This property is not currently available for booking" });
    }

    const booking = await Booking.create({
      property: propertyId,
      tenant: req.user._id,
      moveInDate,
      message,
    });

    return res.status(201).json(booking);
  } catch (err) {
    return res.status(400).json({ message: "Error creating booking", error: err.message });
  }
};

// @route GET /api/bookings/mine  (auth required) - bookings made by logged-in user
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate("property")
      .sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching bookings", error: err.message });
  }
};

// @route GET /api/bookings/received  (auth required) - bookings for properties the user owns
const getReceivedBookings = async (req, res) => {
  try {
    const myProperties = await Property.find({ owner: req.user._id }).select("_id");
    const propertyIds = myProperties.map((p) => p._id);

    const bookings = await Booking.find({ property: { $in: propertyIds } })
      .populate("property")
      .populate("tenant", "name email phone")
      .sort({ createdAt: -1 });

    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching received bookings", error: err.message });
  }
};

// @route PUT /api/bookings/:id/status  (property owner or admin only)
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const booking = await Booking.findById(req.params.id).populate("property");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isOwner = booking.property.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this booking" });
    }

    booking.status = status;
    await booking.save();

    // If confirmed, mark the property unavailable
    if (status === "confirmed") {
      await Property.findByIdAndUpdate(booking.property._id, { isAvailable: false });
    }

    return res.json(booking);
  } catch (err) {
    return res.status(500).json({ message: "Error updating booking status", error: err.message });
  }
};

module.exports = { createBooking, getMyBookings, getReceivedBookings, updateBookingStatus };
