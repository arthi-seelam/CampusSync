import axios from "axios";

const OPENROUTER_API_BASE = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openai/gpt-4o-mini";

// Send conversation to OpenRouter AI and get response
export const askAi = async (messages) => {
  try {
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      throw new Error("No messages provided");
    }

    const response = await axios.post(
      OPENROUTER_API_BASE,
      {
        model: MODEL,
        messages
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const aiResponse = response?.data?.choices?.[0]?.message?.content;
    return aiResponse;
  } catch (error) {
    console.error("OpenRouter API failed:", error.response?.data || error.message);
    throw error;
  }
};