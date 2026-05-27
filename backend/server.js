const express = require("express");
const cors = require("cors");
require("dotenv").config();

const OpenAI = require("openai");

// ── Validate API key at startup ──────────────────────────────────────────────
if (!process.env.OPENROUTER_API_KEY) {
  console.error(
    "❌  OPENROUTER_API_KEY is missing.\n" +
    "    Create a .env file in this directory with:\n" +
    "    OPENROUTER_API_KEY=your_key_here"
  );
  process.exit(1); // crash early — no point running without a key
}

const app = express();

app.use(cors());
app.use(express.json());

// ── OpenRouter client ────────────────────────────────────────────────────────
const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:5173",
    "X-Title": "AI Interview Prep",
  },
});

// ── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("Backend running ✅");
});

// ── Generate questions ───────────────────────────────────────────────────────
app.post("/generate", async (req, res) => {
  const { category } = req.body;

  if (!category || typeof category !== "string" || !category.trim()) {
    return res.status(400).json({ result: "A valid category is required." });
  }

  console.log(`📨  Generating questions for: ${category}`);

  try {
    const completion = await client.chat.completions.create({
      model: "mistralai/mistral-7b-instruct:free",
      messages: [
        {
          role: "system",
          content:
            "You are an expert technical interviewer. Generate clear, specific, and challenging interview questions. " +
            "Return ONLY a numbered list of 5 questions — no preamble, no explanations.",
        },
        {
          role: "user",
          content: `Generate 5 interview questions for a ${category.trim()} role.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 400,
    });

    const answer = completion.choices?.[0]?.message?.content;

    if (!answer) {
      console.error("⚠️  Empty response from OpenRouter:", completion);
      return res.status(502).json({ result: "The AI returned an empty response. Please try again." });
    }

    console.log("✅  Questions generated successfully.");
    res.json({ result: answer });

  } catch (error) {
    // Log the full error on the server for debugging
    console.error("❌  OpenRouter API error:");
    console.error("    Status :", error.status);
    console.error("    Message:", error.message);
    console.error("    Body   :", error.error ?? error.cause ?? "(none)");

    // Return a helpful message to the client
    if (error.status === 401 || error.status === 403) {
      return res.status(500).json({ result: "API key is invalid or unauthorised. Check OPENROUTER_API_KEY in your .env file." });
    }
    if (error.status === 429) {
      return res.status(500).json({ result: "Rate limit reached on the free tier. Wait a moment and try again." });
    }

    res.status(500).json({
      result: error.message || "Something went wrong generating questions. Check the server logs.",
    });
  }
});

// ── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`);
});