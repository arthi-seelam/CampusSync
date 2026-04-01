import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      maxlength: 1000,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "electronics",
        "books",
        "clothing",
        "accessories",
        "documents",
        "keys",
        "wallet",
        "bag",
        "id_cards",
        "mobile",
        "laptop",
        "pets",
        "jewelry",
        "vehicles",
        "other",
      ],
      index: true,
    },

    type: {
      type: String,
      required: true,
      enum: ["lost", "found"],
      index: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    date: {
      type: Date,
      required: true,
    },

    images: [
      {
        type: String,
      },
    ],

    status: {
      type: String,
      enum: ["active", "claimed", "resolved", "expired"],
      default: "active",
      index: true,
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    expiryDate: {
      type: Date,
      default: () =>
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      index: true,
    },
  },
  { timestamps: true }
);

// Text search index for title, description, and location
ItemSchema.index({
  title: "text",
  description: "text",
  location: "text",
});

// Compound index for category, type, and status filtering
ItemSchema.index({ category: 1, type: 1, status: 1 });

// Optional TTL index for automatic item expiration
// ItemSchema.index({ expiryDate: 1 }, { expireAfterSeconds: 0 });

const Item =
  mongoose.models.Item || mongoose.model("Item", ItemSchema);

export default Item;
