import { useState } from "react";
import { OPENROUTER_API_KEY, MODEL } from "./App";

const TOPICS = [
  "Arrays & Strings", "Linked Lists", "Trees & Graphs",
  "Dynamic Programming", "Recursion & Backtracking", "Sorting & Searching",
  "Stacks & Queues", "Hashing & Maps", "Bit Manipulation", "System Design (Low Level)",
];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const LANGUAGES    = ["Any Language", "JavaScript", "Python", "Java", "C++"];

export default function CodingQuestions() {
  const [topic,      setTopic]      = useState(TOPICS[0]);
  const [difficulty, setDifficulty] = useState("Medium");
  const [language,   setLanguage]   = useState("Any Language");
  const [questions,  setQuestions]  = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");

  const generate = async () => {
    setLoading(true); setQuestions([]); setError("");
    const langNote = language === "Any Language" ? "" : ` Involve ${language}.`;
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
            { role: "system", content: "You are an expert coding interview coach. Return ONLY a JSON array of exactly 5 coding interview question strings. Each is a clear problem statement. No preamble, no markdown — just the raw JSON array." },
            { role: "user",   content: `Generate 5 ${difficulty} coding questions on: ${topic}.${langNote}` },
          ],
          temperature: 0.7, max_tokens: 800,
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
      <p className="eyebrow">// coding questions</p>
      <h1>Coding <span>Challenges</span></h1>
      <p className="subtitle">Pick a topic, difficulty and language — get 5 coding problems.</p>

      <label className="field-label" htmlFor="cd-topic">Topic</label>
      <select id="cd-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
        {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>

      <div className="row">
        <div style={{ flex: 1 }}>
          <label className="field-label" htmlFor="cd-diff">Difficulty</label>
          <select id="cd-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label className="field-label" htmlFor="cd-lang">Language</label>
          <select id="cd-lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <button className="btn" onClick={generate} disabled={loading}>
        {loading ? <><span className="spinner" /> Generating…</> : "Generate Questions →"}
      </button>

      {error && <div className="error-box">⚠ {error}</div>}

      {questions.length > 0 && (
        <>
          <hr className="divider" />
          <span className={badgeClass}>{difficulty}</span>
          <p className="results-header">— {topic} · {language}</p>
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