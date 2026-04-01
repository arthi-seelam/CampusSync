const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";

// Generate content using Google Gemini API and parse JSON response
export const generateGeminiResponse = async (prompt) => {
  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const textResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResponse) {
      throw new Error("Empty response from Gemini");
    }

    // Extract JSON from response text
    const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No valid JSON in response");
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("Failed to parse JSON:", textResponse);
      throw new Error("Invalid JSON in response");
    }
  } catch (error) {
    console.error("Gemini API error:", error.message);
    throw error;
  }
};
