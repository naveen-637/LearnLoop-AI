import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;
const MODEL_NAME = "gemini-2.5-flash";

app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5174",
            process.env.FRONTEND_URL,
        ].filter(Boolean),
    })
);
app.use(express.json({ limit: "1mb" }));

// Initialize Gemini client only when API key is present
const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    : null;

app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "LearnLoop AI backend is running",
        aiConfigured: Boolean(ai),
        model: MODEL_NAME,
    });
});

/**
 * Extracts JSON from a Gemini response, stripping optional markdown code fences.
 */
function parseJsonResponse(text) {
    const cleaned = text
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
    return JSON.parse(cleaned);
}

/**
 * Calls Gemini with one automatic retry for transient network/5xx hiccups.
 */
async function generateWithRetry(params, retries = 1) {
    try {
        return await ai.models.generateContent(params);
    } catch (err) {
        const msg = (err?.message || "").toLowerCase();
        const isTransient =
            msg.includes("503") ||
            msg.includes("500") ||
            msg.includes("overloaded") ||
            msg.includes("fetch failed");
        if (retries > 0 && isTransient) {
            await new Promise((r) => setTimeout(r, 800));
            return generateWithRetry(params, retries - 1);
        }
        throw err;
    }
}

app.post("/api/generate", async (req, res) => {
    try {
        const { topic, mode = "explain" } = req.body;

        if (!topic || !topic.trim()) {
            return res.status(400).json({ error: "Please enter a topic or study material." });
        }

        if (!ai) {
            return res.status(503).json({
                error: "Gemini API key is not configured on the server.",
            });
        }

        const instructions = {
            explain:
                "Explain this topic in very simple, beginner-friendly language with clear real-world examples. Use clear headings and bullet points.",
            summary:
                "Create a concise, structured summary with key takeaways and important points. Use clear headings and bullet points.",
            flashcards:
                'Create 8 question-and-answer flashcards. Return ONLY valid JSON in this exact format: {"cards": [{"question": "...", "answer": "..."}]}',
            quiz:
                'Create 5 multiple-choice questions with 4 options each. Return ONLY valid JSON in this exact format: {"questions": [{"question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "..."}]}',
            interview:
                "Create 8 placement interview questions with clear, concise, interview-ready answers. Format each with a numbered question and a clear answer.",
        };

        const selectedInstruction = instructions[mode] || instructions.explain;
        const isJsonMode = mode === "flashcards" || mode === "quiz";

        const prompt = `
You are LearnLoop AI, a friendly personal learning assistant.
${selectedInstruction}

Topic or study material:
${topic.trim()}
`;

        const response = await generateWithRetry({
            model: MODEL_NAME,
            contents: prompt,
            ...(isJsonMode
                ? { config: { responseMimeType: "application/json" } }
                : {}),
        });

        const rawText = response?.text || "";
        if (!rawText.trim()) {
            return res.status(502).json({
                error: "The AI returned an empty response. Please try again or rephrase your topic.",
            });
        }

        if (isJsonMode) {
            try {
                const parsed = parseJsonResponse(rawText);
                return res.json({ result: parsed, mode });
            } catch {
                // Fallback to raw text if model did not return valid JSON
                return res.json({ result: rawText, mode, fallbackText: true });
            }
        }

        res.json({ result: rawText, mode });
    } catch (error) {
        console.error("AI generation error:", error.message);

        const msg = (error.message || "").toLowerCase();
        if (msg.includes("429") || msg.includes("quota") || msg.includes("rate")) {
            return res.status(429).json({
                error: "API quota exceeded. Please wait a moment and try again.",
            });
        }
        if (msg.includes("401") || msg.includes("403") || msg.includes("api key")) {
            return res.status(401).json({
                error: "Invalid or unauthorized Gemini API key. Please check server/.env.",
            });
        }
        if (msg.includes("404") || msg.includes("not found")) {
            return res.status(404).json({
                error: `Configured model (${MODEL_NAME}) is not available for this API key.`,
            });
        }

        res.status(500).json({
            error: "Unable to generate content right now. Please try again.",
        });
    }
});

app.listen(PORT, () => {
    console.log(`LearnLoop AI backend running at http://localhost:${PORT}`);
});
