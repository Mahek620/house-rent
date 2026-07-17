const Property = require("../models/Property");

// @route GET /api/properties
// Public: list approved & available properties, with search/filter support
// Query params: keyword, city, minPrice, maxPrice, type, bedrooms
const getProperties = async (req, res) => {
  try {
    const { keyword, city, minPrice, maxPrice, type, bedrooms } = req.query;

    const query = { status: "approved", isAvailable: true };

    if (keyword) {
      query.$text = { $search: keyword };
    }
    if (city) {
      query.city = { $regex: city, $options: "i" };
    }
    if (type) {
      query.type = type;
    }
    if (bedrooms) {
      query.bedrooms = { $gte: Number(bedrooms) };
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const properties = await Property.find(query)
      .populate("owner", "name email phone")
      .sort({ createdAt: -1 });

    return res.json(properties);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching properties", error: err.message });
  }
};

// @route GET /api/properties/:id
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate("owner", "name email phone");
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    return res.json(property);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching property", error: err.message });
  }
};

// @route POST /api/properties  (auth required)
const createProperty = async (req, res) => {
  try {
    const property = await Property.create({ ...req.body, owner: req.user._id });
    return res.status(201).json(property);
  } catch (err) {
    return res.status(400).json({ message: "Error creating property", error: err.message });
  }
};

// @route PUT /api/properties/:id  (owner or admin only)
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    const isOwner = property.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this listing" });
    }

    // Non-admins cannot self-approve; force back to pending if they edit core details
    const updates = { ...req.body };
    if (req.user.role !== "admin") {
      delete updates.status;
    }

    Object.assign(property, updates);
    await property.save();
    return res.json(property);
  } catch (err) {
    return res.status(400).json({ message: "Error updating property", error: err.message });
  }
};

// @route DELETE /api/properties/:id  (owner or admin only)
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    const isOwner = property.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this listing" });
    }

    await property.deleteOne();
    return res.json({ message: "Property deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Error deleting property", error: err.message });
  }
};

// @route GET /api/properties/mine/list  (auth required) - properties owned by logged-in user
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 });
    return res.json(properties);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching your properties", error: err.message });
  }
};

// @route GET /api/properties/admin/all  (admin only) - all listings regardless of status
const getAllForAdmin = async (req, res) => {
  try {
    const properties = await Property.find({})
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    return res.json(properties);
  } catch (err) {
    return res.status(500).json({ message: "Error fetching listings", error: err.message });
  }
};

// @route PUT /api/properties/:id/status  (admin only) - approve/reject a listing
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    return res.json(property);
  } catch (err) {
    return res.status(500).json({ message: "Error updating status", error: err.message });
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  getAllForAdmin,
  updateStatus,
};
