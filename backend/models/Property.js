const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    type: {
      type: String,
      enum: ["Apartment", "House", "Villa", "Studio", "PG/Hostel"],
      required: true,
    },
    price: { type: Number, required: true },
    location: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    bedrooms: { type: Number, default: 1 },
    bathrooms: { type: Number, default: 1 },
    areaSqft: { type: Number },
    images: [{ type: String }],
    amenities: [{ type: String }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Text index to support keyword search across key fields
propertySchema.index({ title: "text", location: "text", city: "text" });

module.exports = mongoose.model("Property", propertySchema);
