import { useState } from "react";
import { OPENROUTER_API_KEY, MODEL } from "./App";

const TOPICS = [
  "Quantitative Aptitude", "Logical Reasoning", "Verbal Ability",
  "Data Interpretation", "Number Series", "Puzzles & Brain Teasers",
  "Time, Speed & Distance", "Probability & Permutations",
  "Profit, Loss & Percentages", "Clock & Calendar Problems",
];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function AptitudeQuestions() {
  const [topic,      setTopic]      = useState(TOPICS[0]);
  const [difficulty, setDifficulty] = useState("Medium");
  const [questions,  setQuestions]  = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");

  const generate = async () => {
    setLoading(true); setQuestions([]); setError("");
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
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
            { role: "system", content: "You are an aptitude test expert. Return ONLY a JSON array of exactly 5 aptitude question strings. Each should be a complete question with 4 options (A, B, C, D) and the correct answer at the end. No preamble, no markdown — just the raw JSON array." },
            { role: "user",   content: `Generate 5 ${difficulty} aptitude questions on: ${topic}. Include A/B/C/D options and mark the correct answer.` },
          ],
          temperature: 0.6, max_tokens: 1000,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) throw new Error("Invalid API key.");
        if (res.status === 429) throw new Error("Rate limit hit. Wait and try again.");
        throw new Error(data?.error?.message || "OpenRouter error.");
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

  const badgeClass = difficulty === "Easy" ? "badge badge-easy" : difficulty === "Hard" ? "badge badge-hard" : "badge badge-medium";

  return (
    <>
      <p className="eyebrow">// aptitude questions</p>
      <h1>Aptitude <span>Practice</span></h1>
      <p className="subtitle">Pick a topic and difficulty — get 5 MCQ questions with answers.</p>

      <label className="field-label" htmlFor="ap-topic">Topic</label>
      <select id="ap-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
        {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>

      <label className="field-label" htmlFor="ap-diff">Difficulty</label>
      <select id="ap-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
        {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
      </select>

      <button className="btn" onClick={generate} disabled={loading}>
        {loading ? <><span className="spinner" /> Generating…</> : "Generate Questions →"}
      </button>

      {error && <div className="error-box">⚠ {error}</div>}

      {questions.length > 0 && (
        <>
          <hr className="divider" />
          <span className={badgeClass}>{difficulty}</span>
          <p className="results-header">— {topic}</p>
          {questions.map((q, i) => (
            <div className="question-item" key={i} style={{ animationDelay: `${i * 80}ms` }}>
              <span className="q-num">0{i + 1}</span>
              <span className="q-text">{q}</span>
            </div>
          ))}
        </>
      )}
    </>
  );
}