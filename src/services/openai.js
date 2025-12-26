// const OPENAI_API_KEY =

// const API_URL = "https://api.openai.com/v1/chat/completions";

export function isApiKeyConfigured() {
  // Check if key exists, is not empty, and starts with 'sk-'
  if (!OPENAI_API_KEY) return false;
  if (OPENAI_API_KEY.trim() === "") return false;
  if (OPENAI_API_KEY.includes("paste-your-key")) return false;
  if (OPENAI_API_KEY.includes("YOUR_OPENAI")) return false;
  if (!OPENAI_API_KEY.startsWith("sk-")) return false;

  return true;
}

/**
 * Generates a personalized affirmation using OpenAI
 *
 * @param {string} mood - Optional mood context (e.g., 'stressed', 'happy')
 * @param {string} focus - Optional focus area (e.g., 'confidence', 'calm')
 * @returns {Promise<string>} - The generated affirmation
 */
export async function generateAffirmation(mood = null, focus = null) {
  // If API key is not configured, return fallback immediately
  if (!isApiKeyConfigured()) {
    console.log("OpenAI API key not configured, using fallback");
    return getFallbackAffirmation();
  }

  try {
    // Build the prompt based on optional parameters
    let promptContext = "";

    if (mood) {
      promptContext += `The user is feeling ${mood}. `;
    }
    if (focus) {
      promptContext += `They want to focus on ${focus}. `;
    }

    // The system message tells the AI how to behave
    const systemMessage = `You are a compassionate wellness coach. Generate a single, powerful affirmation that is:
- Personal and warm (use "you" statements)
- Positive and uplifting
- Between 15-30 words
- Easy to remember and repeat
- Focused on self-worth, growth, or inner peace

Only respond with the affirmation itself, no quotes, no explanation.`;

    // The user message is what we're asking for
    const userMessage = promptContext
      ? `Generate an affirmation for someone who: ${promptContext}`
      : "Generate a beautiful, inspiring affirmation for today.";

    console.log("Calling OpenAI API...");

    // Make the API request
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY.trim()}`,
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

    // Check if request was successful
    if (!response.ok) {
      const error = await response.json();
      console.log("OpenAI API Error:", error);
      throw new Error(error.error?.message || "Failed to generate affirmation");
    }

    // Parse the response
    const data = await response.json();
    console.log("OpenAI Response received successfully");

    // Extract the affirmation text from the response
    const affirmation = data.choices[0]?.message?.content?.trim();

    if (!affirmation) {
      throw new Error("No affirmation received");
    }

    return affirmation;
  } catch (error) {
    console.log("Error generating affirmation:", error.message);

    // Return a fallback affirmation if API fails
    return getFallbackAffirmation();
  }
}

/**
 * Returns a random fallback affirmation if the API fails
 * This ensures users always get something positive
 */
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

  const randomIndex = Math.floor(Math.random() * fallbacks.length);
  return fallbacks[randomIndex];
}
