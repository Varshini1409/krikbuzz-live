let aiClient = null;

function getClient() {
  if (aiClient) return aiClient;
  if (!process.env.GEMINI_API_KEY) return null;

  try {
    const { GoogleGenAI } = require("@google/genai");
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    return aiClient;
  } catch (_err) {
    return null;
  }
}

async function generateJSON(systemInstruction, prompt, fallback) {
  const client = getClient();
  if (!client) return fallback;

  try {
    const resp = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });
    return JSON.parse(resp.text);
  } catch (_err) {
    return fallback;
  }
}

async function generateText(systemInstruction, prompt, fallback) {
  const client = getClient();
  if (!client) return fallback;

  try {
    const resp = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });
    const text = (resp.text || "").trim();
    return text || fallback;
  } catch (_err) {
    return fallback;
  }
}

module.exports = {
  generateJSON,
  generateText,
};
