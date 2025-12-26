import CONFIG from "../config";

const API_URL = "https://api.openai.com/v1/chat/completions";

/**
 * Check if the API key is configured
 */
export function isApiKeyConfigured() {
  const key = CONFIG.OPENAI_API_KEY;
  if (!key) return false;
  if (key.includes("YOUR_KEY")) return false;
  if (!key.startsWith("sk-")) return false;
  return true;
}

/**
 * Generates a personalized affirmation using OpenAI
 */
export async function generateAffirmation(mood = null, focus = null) {
  if (!isApiKeyConfigured()) {
    console.log("OpenAI API key not configured, using fallback");
    return getFallbackAffirmation();
  }

  try {
    let promptContext = "";
    if (mood) promptContext += `The user is feeling ${mood}. `;
    if (focus) promptContext += `They want to focus on ${focus}. `;

    const systemMessage = `You are a compassionate wellness coach. Generate a single, powerful affirmation that is:
- Personal and warm (use "you" statements)
- Positive and uplifting
- Between 15-30 words
- Easy to remember and repeat
- Focused on self-worth, growth, or inner peace

Only respond with the affirmation itself, no quotes, no explanation.`;

    const userMessage = promptContext
      ? `Generate an affirmation for someone who: ${promptContext}`
      : "Generate a beautiful, inspiring affirmation for today.";

    console.log("Calling OpenAI API...");

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${CONFIG.OPENAI_API_KEY.trim()}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemMessage },
          { role: "user", content: userMessage },
        ],
        max_tokens: 100,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.log("OpenAI API Error:", error);
      throw new Error(error.error?.message || "Failed to generate affirmation");
    }

    const data = await response.json();
    console.log("OpenAI Response received successfully");

    const affirmation = data.choices[0]?.message?.content?.trim();
    if (!affirmation) throw new Error("No affirmation received");

    return affirmation;
  } catch (error) {
    console.log("Error generating affirmation:", error.message);
    return getFallbackAffirmation();
  }
}

function getFallbackAffirmation() {
  const fallbacks = [
    "You are worthy of love, success, and happiness. Embrace today with open arms.",
    "Every breath you take is a fresh start. You have the power to create positive change.",
    "Your journey is unique and beautiful. Trust the process and believe in yourself.",
    "You are stronger than you know. Today, you will overcome any challenge with grace.",
    "Happiness flows through you naturally. You deserve all the good things coming your way.",
    "Your potential is limitless. Take one small step today toward your biggest dreams.",
    "You are enough, exactly as you are. Your presence makes the world brighter.",
    "Peace lives within you. With each moment, you grow calmer and more centered.",
    "You have the courage to face today. Every experience is helping you grow.",
    "Your light shines bright. Share your gifts with the world without hesitation.",
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}
