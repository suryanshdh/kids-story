/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy loads Gemini Client to avoid crashing when the API key is not yet configured
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please add it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST endpoint to generate a new child-friendly Hindi story
app.post("/api/generate-story", async (req, res) => {
  try {
    const { ageGroup, themeId, customThemeDescription } = req.body;

    if (!ageGroup || !themeId) {
      return res.status(400).json({ error: "Missing required parameters: ageGroup, themeId" });
    }

    const ai = getAiClient();

    // Context learning prompt about teaching kids aged 3-7 rules, eating, politeness
    const systemInstruction = `You are a creative, polite Indian storyteller specializing in moral lessons, life habits, and discipline stories for children aged 3 to 7 years old.
Your target audience is Indian mothers who want to read/play these stories to their chatty, energetic, and sometimes fidgety children.

RULES:
1. Every story must be set in an engaging, cheerful Indian domestic or fantasy setup with attractive Indian kids' names (like Chintu, Pinky, Kabir, Meera, Sonu, Kittu) or wise/cute animal names (like Cheeku the monkey, Appu the baby elephant, Golu, Tiku bunny).
2. The story MUST use the HINDI language (in Devanagari script).
3. The story should be dialogue heavy. Children aged 3-7 retain information and stay engaged through lively dialogue, exclamations (e.g. 'Arey baap re!', 'Waah!', 'Oho!', 'Aha!'), and simple questions rather than dry narration.
4. Structure the narrative into a sequence of 12 to 18 slides/cards. This matches a slow, engaging 10-minute storytelling and listening session with a mother and child.
5. Emphasize why the right action is good and the wrong action is bad/hurtful, leading to a happy, warm resolution where the child corrects behavior.
6. Provide a slow, deliberate speech pacing feel with lots of expressive emotion.
7. Return the response strictly as valid, escape-correct JSON matching the defined schema structure.`;

    const randomSeedCode = Math.floor(Math.random() * 1000000);
    const prompt = `Generate a story for a child of age group "${ageGroup}" years old.
Theme of the story: ${themeId}.
Details of theme: ${customThemeDescription || "Standard theme-based discipline teaching, focusing on positive habits"}.

Story uniqueness seed: ${randomSeedCode}. IMPORTANT: To ensure that mothers get a new unique story every single time they click generate (even with the same behavior checklist), you must use a completely different storyline, original character names, fresh situations, and tailored dialogues. Avoid repeating simple templates.

Structure requirements:
- Create a beautiful, emotional, dialogues-filled story of around 12 to 18 scene dialogue units.
- In each scene, make the dialogue rich in sweet Hindi, polite phrases, and gentle moral guidance.
- Make sure to fill in all JSON parameters correctly under the specified schema in Devanagari and transliterated Roman text (English transliteration/Hinglish) so both mother and child can follow along easily.`;

    console.log(`Generating story via Gemini 3.5 Flash... (Seed: ${randomSeedCode})`, { ageGroup, themeId });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.95,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleHindi: { type: Type.STRING, description: "An engaging title of the story in Hindi (Devanagari)" },
            titleRoman: { type: Type.STRING, description: "Romanized Hindi transliteration (Hinglish) of the title (e.g., Chintu aur Lal Tamatar)" },
            moralLessonHindi: { type: Type.STRING, description: "A highly direct, simple moral line / sweet advice in Hindi (Devanagari)" },
            moralLessonEnglish: { type: Type.STRING, description: "The moral lesson in polite English" },
            summary: { type: Type.STRING, description: "Brief background/guidance for the mother about what habit this story helps teach" },
            dialogues: {
              type: Type.ARRAY,
              description: "Array of 12-18 scenes representing Dialogue/Narrator nodes. The story must unfold in dialogue. Break long scenes into smaller dialogue cards.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER, description: "Incremental ID starting at 1" },
                  speaker: { type: Type.STRING, description: "Character speaking in English/Latin characters (e.g., Mummy, Sonu, Appu the Elephant, Narrator)" },
                  speakerHindi: { type: Type.STRING, description: "Character name in Devanagari Hindi" },
                  textHindi: { type: Type.STRING, description: "The spoken dialogue or narrated line in polite Hindi (Devanagari). Keep lines expressive and include cute exclamations like 'Arey!', 'Suno toh!' to engage a 3-7 year old child." },
                  textRoman: { type: Type.STRING, description: "Hinglish transliteration of textHindi for parents who prefer reading in Latin script" },
                  textEnglish: { type: Type.STRING, description: "Polite English translation of textHindi to aid parent explaining" },
                  emotionalNote: { type: Type.STRING, description: "Instruction for emotional expression inside parentheses (e.g., प्यार से, हैरान होकर, समझाते हुए, हँसते हुए, खिलखिलाते हुए)" },
                  illustrationPrompt: { type: Type.STRING, description: "Detailed comic style child-friendly illustration scene prompt for children's storybook (no text in image)" },
                  emoji: { type: Type.STRING, description: "Single cute colorful character/theme emoji for kids to see (e.g. 🥦, 🧸, 🐘, 🦁, 🧼, 📱)" }
                },
                required: [
                  "id", "speaker", "speakerHindi", "textHindi", "textRoman", "textEnglish", "emotionalNote", "illustrationPrompt", "emoji"
                ]
              }
            }
          },
          required: [
            "titleHindi", "titleRoman", "moralLessonHindi", "moralLessonEnglish", "summary", "dialogues"
          ]
        }
      }
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("No responses received from the AI model.");
    }

    // Clean markdown code blocks from the model's text response if present
    let cleanedText = textResponse.trim();
    if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
    }

    const storyData = JSON.parse(cleanedText);
    return res.json(storyData);

  } catch (error: any) {
    console.error("Story generation failed:", error);
    return res.status(500).json({
      error: error.message || "Something went wrong while composing this beautiful story. Please try again or check your API key in settings."
    });
  }
});

// Configure Vite or Static Fallback
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite development middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled static assets from dist folder...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kahani Pitara server active at http://localhost:${PORT}`);
  });
}

startServer();
