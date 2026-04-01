import UserModel from "../models/User.Models.js";
import uploadOnCloudinary from "../config/cloudinary.js";

// Get current logged-in user profile
export const currentUser = async (req, res) => {
  try {
    const user = await UserModel.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      user
    });
  } catch (error) {
    console.error("Error fetching user:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch user" });
  }
};

// Update user profile info and image
export const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updateData = {};

    if (name) {
      updateData.name = name.trim();
    }

    if (phone) {
      updateData.phone = phone.trim();
    }

    if (req.file) {
      try {
        const uploadedUrl = await uploadOnCloudinary(req.file.path);
        updateData.ProfileImage = uploadedUrl;
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError.message);
        return res.status(400).json({
          success: false,
          message: "Failed to upload image"
        });
      }
    }

    const user = await UserModel.findByIdAndUpdate(
      req.userId,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user
    });
  } catch (error) {
    console.error("Error updating profile:", error.message);
    return res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};