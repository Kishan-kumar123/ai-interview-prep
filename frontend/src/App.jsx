import { useState } from "react";
import InterviewQuestions from "./InterviewQuestions";
import CodingQuestions from "./CodingQuestions";
import AptitudeQuestions from "./AptitudeQuestions";

export const OPENROUTER_API_KEY = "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";
export const MODEL = "deepseek/deepseek-v4-flash:free";

const TABS = [
  { id: "interview", label: "Interview", icon: "💼" },
  { id: "coding",    label: "Coding",    icon: "💻" },
  { id: "aptitude",  label: "Aptitude",  icon: "🧠" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("interview");

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0a; color: #e8e8e8; font-family: 'Syne', sans-serif; min-height: 100vh; }
        .layout {
          min-height: 100vh; display: flex; flex-direction: column;
          background:
            radial-gradient(ellipse 60% 40% at 70% 10%, rgba(234,179,8,0.07) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 20% 80%, rgba(251,146,60,0.05) 0%, transparent 60%),
            #0a0a0a;
        }
        .navbar {
          border-bottom: 1px solid rgba(255,255,255,0.07);
          padding: 0 24px; display: flex; align-items: center;
          justify-content: space-between; height: 60px;
          position: sticky; top: 0;
          background: rgba(10,10,10,0.85); backdrop-filter: blur(12px); z-index: 100;
        }
        .nav-brand { font-size: 16px; font-weight: 800; color: #fff; letter-spacing: -0.02em; }
        .nav-brand span { color: #eab308; }
        .nav-tabs { display: flex; gap: 4px; }
        .nav-tab {
          padding: 7px 16px; font-size: 13px; font-family: 'Syne', sans-serif;
          font-weight: 600; border: 1px solid transparent; border-radius: 8px;
          cursor: pointer; background: transparent; color: rgba(255,255,255,0.45);
          transition: all 0.15s; display: flex; align-items: center; gap: 6px;
        }
        .nav-tab:hover { color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.05); }
        .nav-tab.active { background: rgba(234,179,8,0.12); border-color: rgba(234,179,8,0.3); color: #eab308; }
        .page-content { flex: 1; display: flex; align-items: flex-start; justify-content: center; padding: 48px 20px; }
        .card { width: 100%; max-width: 620px; }
        .eyebrow { font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #eab308; margin-bottom: 14px; }
        h1 { font-size: clamp(28px, 5vw, 42px); font-weight: 800; line-height: 1.05; color: #fff; margin-bottom: 8px; }
        h1 span { color: #eab308; }
        .subtitle { font-family: 'DM Mono', monospace; font-size: 12px; color: rgba(255,255,255,0.3); margin-bottom: 32px; line-height: 1.6; }
        .field-label { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 8px; display: block; }
        select {
          width: 100%; padding: 13px 16px; font-size: 14px; font-family: 'Syne', sans-serif;
          font-weight: 600; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px; color: #fff; outline: none; cursor: pointer; appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23eab308' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 14px center;
          transition: border-color 0.2s; margin-bottom: 14px;
        }
        select:focus { border-color: rgba(234,179,8,0.5); }
        select option { background: #1a1a1a; }
        .btn {
          width: 100%; padding: 14px; font-size: 14px; font-family: 'Syne', sans-serif;
          font-weight: 700; letter-spacing: 0.04em; background: #eab308; color: #0a0a0a;
          border: none; border-radius: 10px; cursor: pointer;
          transition: transform 0.15s, opacity 0.15s;
          display: flex; align-items: center; justify-content: center; gap: 10px;
        }
        .btn:hover:not(:disabled) { transform: translateY(-1px); }
        .btn:active:not(:disabled) { transform: translateY(0); }
        .btn:disabled { opacity: 0.45; cursor: not-allowed; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          width: 15px; height: 15px; border: 2px solid rgba(0,0,0,0.2);
          border-top-color: #0a0a0a; border-radius: 50%;
          animation: spin 0.7s linear infinite; flex-shrink: 0;
        }
        .error-box {
          margin-top: 18px; padding: 13px 15px;
          background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.22);
          border-radius: 10px; font-family: 'DM Mono', monospace;
          font-size: 12px; color: #fca5a5; line-height: 1.5;
        }
        .divider { border: none; border-top: 1px solid rgba(255,255,255,0.06); margin: 28px 0; }
        .results-header { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #eab308; margin-bottom: 14px; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .question-item {
          display: flex; gap: 14px; padding: 15px;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px; margin-bottom: 10px; animation: fadeUp 0.4s ease both;
        }
        .q-num { font-family: 'DM Mono', monospace; font-size: 11px; color: #eab308; font-weight: 500; padding-top: 2px; flex-shrink: 0; min-width: 22px; }
        .q-text { font-size: 14px; line-height: 1.65; color: rgba(255,255,255,0.8); white-space: pre-wrap; }
        .badge { display: inline-block; font-family: 'DM Mono', monospace; font-size: 10px; font-weight: 500; padding: 3px 9px; border-radius: 20px; margin-bottom: 14px; }
        .badge-easy   { background: rgba(34,197,94,0.1);  border: 1px solid rgba(34,197,94,0.25);  color: #86efac; }
        .badge-medium { background: rgba(234,179,8,0.1);  border: 1px solid rgba(234,179,8,0.25);  color: #fde047; }
        .badge-hard   { background: rgba(239,68,68,0.1);  border: 1px solid rgba(239,68,68,0.25);  color: #fca5a5; }
        .row { display: flex; gap: 10px; margin-bottom: 14px; }
        .row select { margin-bottom: 0; }
      `}</style>

      <div className="layout">
        <nav className="navbar">
          <div className="nav-brand">Interview <span>Prep</span></div>
          <div className="nav-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`nav-tab ${activeTab === t.id ? "active" : ""}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </nav>
        <div className="page-content">
          <div className="card">
            {activeTab === "interview" && <InterviewQuestions />}
            {activeTab === "coding"    && <CodingQuestions />}
            {activeTab === "aptitude"  && <AptitudeQuestions />}
          </div>
        </div>
      </div>
    </>
  );
}
