import Item from "../models/Item.js";
import User from "../models/User.Models.js";
import ClaimedModel from "../models/claimed.models.js";
import uploadOnCloudinary from "../config/cloudinary.js";

// Create a new lost/found item
export const createItem = async (req, res) => {
  try {
    const { title, description, category, type, location, date } = req.body;

    if (!title || !description || !category || !type || !location || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const images = [];
    if (req.file) {
      try {
        const uploadedUrl = await uploadOnCloudinary(req.file.path);
        if (uploadedUrl) {
          images.push(uploadedUrl);
        }
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError.message);
        return res.status(400).json({ message: "Failed to upload image" });
      }
    }

    const item = await Item.create({
      title,
      description,
      category,
      type,
      location,
      date,
      images,
      postedBy: req.userId,
    });

    res.status(201).json({ message: "Item posted successfully", item });
  } catch (error) {
    console.error("Error creating item:", error.message);
    res.status(500).json({ message: "Failed to create item" });
  }
};

// Update an existing item
export const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const item = await Item.findById(id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (String(item.postedBy) !== String(userId)) return res.status(403).json({ message: "Not authorized" });

    const { title, description, category, type, location, date } = req.body;
    if (typeof title === "string") item.title = title.trim();
    if (typeof description === "string") item.description = description.trim();
    if (typeof category === "string") item.category = category;
    if (typeof type === "string") item.type = type;
    if (typeof location === "string") item.location = location;
    if (date) item.date = new Date(date);

    if (req.file) {
      try {
        const uploadedUrl = await uploadOnCloudinary(req.file.path);
        if (uploadedUrl) item.images.push(uploadedUrl);
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError.message);
        return res.status(400).json({ message: "Failed to upload image" });
      }
    }

    await item.save();
    return res.status(200).json({ message: "Item updated", item });
  } catch (error) {
    console.error("Error updating item:", error.message);
    return res.status(500).json({ message: "Failed to update item" });
  }
};

// Delete an item
export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const item = await Item.findById(id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (String(item.postedBy) !== String(userId)) return res.status(403).json({ message: "Not authorized" });

    await Item.findByIdAndDelete(id);
    return res.status(200).json({ message: "Item deleted" });
  } catch (error) {
    console.error("Error deleting item:", error.message);
    return res.status(500).json({ message: "Failed to delete item" });
  }
};

// Get all items
export const getAllItems = async (req, res) => {
  try {
    const items = await Item.find()
      .populate("postedBy", "name email phone ProfileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    console.error("Error fetching items:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch items" });
  }
};

// Create a claim request for a lost item
export const createClaimRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { identifyingDetails, lostLocation, lostDate } = req.body;

    if (!identifyingDetails) {
      return res.status(400).json({ message: "Identifying details are required" });
    }

    const item = await Item.findById(id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const claim = await ClaimedModel.create({
      item: item._id,
      postedBy: item.postedBy,
      claimant: req.userId,
      identifyingDetails,
      lostLocation,
      lostDate: lostDate ? new Date(lostDate) : undefined,
      status: "pending",
    });

    return res.status(201).json({ message: "Claim submitted", claim });
  } catch (error) {
    console.error("Error creating claim:", error.message);
    return res.status(500).json({ message: "Failed to create claim" });
  }
};

// Get claim requests for user's posted items
export const getClaimRequests = async (req, res) => {
  try {
    const claims = await ClaimedModel.find({ postedBy: req.userId })
      .populate("item", "title category location date status images")
      .populate("claimant", "name email ProfileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("Error fetching claims:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch claims" });
  }
};

// Update claim score and status
export const updateClaimScore = async (req, res) => {
  try {
    const { id } = req.params;
    const { score, rejectReason } = req.body;

    if (score === undefined || score === null) {
      return res.status(400).json({ message: "Score is required" });
    }

    const parsedScore = Number(score);
    if (Number.isNaN(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      return res.status(400).json({ message: "Score must be between 0 and 100" });
    }

    const claim = await ClaimedModel.findById(id);
    if (!claim) return res.status(404).json({ message: "Claim not found" });
    if (String(claim.postedBy) !== String(req.userId)) return res.status(403).json({ message: "Not authorized" });

    claim.score = parsedScore;
    claim.status = parsedScore >= 60 ? "approved" : "rejected";
    claim.rejectReason = claim.status === "rejected" ? (rejectReason || "").toString() : "";

    await claim.save();
    return res.status(200).json({ message: "Score updated", claim });
  } catch (error) {
    console.error("Error updating claim score:", error.message);
    return res.status(500).json({ message: "Failed to update score" });
  }
};

// Get claims made by current user
export const getMyClaims = async (req, res) => {
  try {
    const claims = await ClaimedModel.find({ claimant: req.userId })
      .populate("item", "title category location date status images")
      .populate("postedBy", "name email phone ProfileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("Error fetching my claims:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch claims" });
  }
};