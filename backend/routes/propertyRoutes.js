const express = require("express");
const router = express.Router();
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  getAllForAdmin,
  updateStatus,
} = require("../controllers/propertyController");
const { protect, authorize } = require("../middleware/auth");

// Specific routes must come before "/:id" to avoid being shadowed
router.get("/mine/list", protect, getMyProperties);
router.get("/admin/all", protect, authorize("admin"), getAllForAdmin);
router.put("/:id/status", protect, authorize("admin"), updateStatus);

router.get("/", getProperties);
router.get("/:id", getPropertyById);
router.post("/", protect, createProperty);
router.put("/:id", protect, updateProperty);
router.delete("/:id", protect, deleteProperty);

module.exports = router;
