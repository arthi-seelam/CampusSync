import { generateExamPrompt } from "../config/promptBuilder.js";
import Note from "../models/Notes.Models.js";
import UserModel from "../models/User.Models.js";
import { generateGeminiResponse } from "../services/gemini.services.js";

const MIN_CREDITS_FOR_NOTES = 10;

export const generateNotes = async (req, res) => {
  try {
    const {
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart
    } = req.body;

    if (!topic) {
      return res.status(400).json({ message: "Topic is required" });
    }

    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.credits < MIN_CREDITS_FOR_NOTES) {
      user.isCreditAvailable = false;
      await user.save();
      return res.status(403).json({
        message: "Not enough credits",
        credits: user.credits
      });
    }

    const prompt = generateExamPrompt({
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart
    });

    const contentData = await generateGeminiResponse(prompt);

    const newNote = await Note.create({
      user: user._id,
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart,
      content: contentData
    });

    user.notes.push(newNote._id);
    user.credits -= MIN_CREDITS_FOR_NOTES;
    if (user.credits <= 0) user.isCreditAvailable = false;
    await user.save();

    return res.status(201).json({
      message: "Notes generated successfully",
      notes: newNote,
      remainingCredits: user.credits
    });
  } catch (error) {
    console.error("Failed to generate notes:", error.message);
    return res.status(500).json({ message: "Failed to generate notes" });
  }
};
