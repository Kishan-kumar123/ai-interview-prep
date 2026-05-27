import { useState } from "react";
import { OPENROUTER_API_KEY, MODEL } from "./App";

const CATEGORIES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "HR Interview",
  "Java Developer",
  "Python Developer",
  "DevOps Engineer",
  "Data Scientist",
  "React Developer",
  "Node.js Developer",
  "System Design",
  "Product Manager",
];

export default function InterviewQuestions() {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setLoading(true);
    setQuestions([]);
    setError("");

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "AI Interview Prep",
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: "system",
              content:
                "You are an expert technical interviewer. Return ONLY a JSON array of exactly 5 interview question strings. No preamble, no explanation, no markdown — just the raw JSON array.",
            },
            {
              role: "user",
              content: `Generate 5 interview questions for a ${category} role.`,
            },
          ],
          temperature: 0.7,
          max_tokens: 600,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) throw new Error("Invalid API key.");
        if (response.status === 429) throw new Error("Rate limit hit. Wait a moment and try again.");
        throw new Error(data?.error?.message || "OpenRouter returned an error.");
      }

      const raw = data.choices?.[0]?.message?.content ?? "";
      let parsed;
      try {
        parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
        if (!Array.isArray(parsed)) throw new Error();
      } catch {
        parsed = raw.split("\n").map((l) => l.replace(/^\d+[\.\)]\s*/, "").trim()).filter(Boolean);
      }

      setQuestions(parsed);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <p className="eyebrow">// interview questions</p>
      <h1>Role-based <span>Interview</span></h1>
      <p className="subtitle">
        Pick a role and get 5 targeted interview questions.
      </p>

      <label className="field-label" htmlFor="iv-cat">Role / Category</label>
      <select id="iv-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <button className="btn" onClick={generate} disabled={loading}>
        {loading ? <><span className="spinner" /> Generating…</> : "Generate Questions →"}
      </button>

      {error && <div className="error-box">⚠ {error}</div>}

      {questions.length > 0 && (
        <div className="results">
          <hr className="divider" />
          <p className="results-header">— {category} questions</p>
          {questions.map((q, i) => (
            <div className="question-item" key={i} style={{ animationDelay: `${i * 80}ms` }}>
              <span className="q-num">0{i + 1}</span>
              <span className="q-text">{q}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
