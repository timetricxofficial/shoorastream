# 🎯 ShooraStream — How To Use Guide

> Real-time sports scoring + OBS Overlay system

---

## 1️⃣ System Overview

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="800" height="200">
  <rect width="800" height="200" fill="#0f0f1a" rx="12"/>

  <!-- Admin Panel -->
  <rect x="30" y="40" width="160" height="120" rx="10" fill="#1e1b4b" stroke="#6366f1" stroke-width="2"/>
  <text x="110" y="75" text-anchor="middle" fill="#a5b4fc" font-size="13" font-weight="bold">👨‍💼 Admin Panel</text>
  <text x="110" y="97" text-anchor="middle" fill="#94a3b8" font-size="10">Score / Timer</text>
  <text x="110" y="114" text-anchor="middle" fill="#94a3b8" font-size="10">Archery Arrows</text>
  <text x="110" y="131" text-anchor="middle" fill="#94a3b8" font-size="10">Ad Controls</text>

  <!-- Arrow 1 -->
  <path d="M 195 100 L 295 100" stroke="#6366f1" stroke-width="2" marker-end="url(#arr)"/>
  <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#6366f1"/></marker></defs>
  <text x="245" y="90" text-anchor="middle" fill="#fbbf24" font-size="9">API Call</text>
  <text x="245" y="115" text-anchor="middle" fill="#64748b" font-size="9">POST /updateScore</text>

  <!-- MongoDB -->
  <rect x="300" y="40" width="160" height="120" rx="10" fill="#052e16" stroke="#22c55e" stroke-width="2"/>
  <text x="380" y="75" text-anchor="middle" fill="#86efac" font-size="13" font-weight="bold">🗄️ MongoDB</text>
  <text x="380" y="97" text-anchor="middle" fill="#94a3b8" font-size="10">Match Document</text>
  <text x="380" y="114" text-anchor="middle" fill="#94a3b8" font-size="10">version++</text>
  <text x="380" y="131" text-anchor="middle" fill="#94a3b8" font-size="10">Archery Sets Data</text>

  <!-- Arrow 2 -->
  <path d="M 465 100 L 565 100" stroke="#22c55e" stroke-width="2" marker-end="url(#arr2)"/>
  <defs><marker id="arr2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#22c55e"/></marker></defs>
  <text x="515" y="90" text-anchor="middle" fill="#fbbf24" font-size="9">Polling</text>
  <text x="515" y="115" text-anchor="middle" fill="#64748b" font-size="9">version check</text>

  <!-- OBS Overlay -->
  <rect x="570" y="40" width="200" height="120" rx="10" fill="#1a0a2e" stroke="#fbbf24" stroke-width="2"/>
  <text x="670" y="75" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="bold">📺 OBS Overlay</text>
  <text x="670" y="97" text-anchor="middle" fill="#94a3b8" font-size="10">Scoreboard updates</text>
  <text x="670" y="114" text-anchor="middle" fill="#94a3b8" font-size="10">Arrow dots display</text>
  <text x="670" y="131" text-anchor="middle" fill="#94a3b8" font-size="10">Timer / Counter</text>
</svg>
```

---

## 2️⃣ Create a Match (Dashboard)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 160" width="700" height="160">
  <rect width="700" height="160" fill="#0f0f1a" rx="12"/>

  <!-- Step 1 -->
  <rect x="20" y="30" width="140" height="100" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5"/>
  <circle cx="90" cy="55" r="14" fill="#6366f1"/>
  <text x="90" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="bold">1</text>
  <text x="90" y="85" text-anchor="middle" fill="#a5b4fc" font-size="10">Dashboard →</text>
  <text x="90" y="100" text-anchor="middle" fill="#a5b4fc" font-size="10">"New Match"</text>
  <text x="90" y="115" text-anchor="middle" fill="#64748b" font-size="9">click button</text>

  <path d="M 165 80 L 195 80" stroke="#6366f1" stroke-width="2" marker-end="url(#a1)"/>
  <defs><marker id="a1" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#6366f1"/></marker></defs>

  <!-- Step 2 -->
  <rect x="200" y="30" width="140" height="100" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5"/>
  <circle cx="270" cy="55" r="14" fill="#6366f1"/>
  <text x="270" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="bold">2</text>
  <text x="270" y="82" text-anchor="middle" fill="#a5b4fc" font-size="10">Select Sport:</text>
  <text x="270" y="97" text-anchor="middle" fill="#fbbf24" font-size="11">🏹 Archery</text>
  <text x="270" y="113" text-anchor="middle" fill="#64748b" font-size="9">or any other sport</text>

  <path d="M 345 80 L 375 80" stroke="#6366f1" stroke-width="2" marker-end="url(#a2)"/>
  <defs><marker id="a2" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#6366f1"/></marker></defs>

  <!-- Step 3 -->
  <rect x="380" y="30" width="140" height="100" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5"/>
  <circle cx="450" cy="55" r="14" fill="#6366f1"/>
  <text x="450" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="bold">3</text>
  <text x="450" y="82" text-anchor="middle" fill="#a5b4fc" font-size="10">Enter Team Names</text>
  <text x="450" y="97" text-anchor="middle" fill="#94a3b8" font-size="9">India vs Australia</text>
  <text x="450" y="113" text-anchor="middle" fill="#64748b" font-size="9">→ Create Match</text>

  <path d="M 525 80 L 555 80" stroke="#22c55e" stroke-width="2" marker-end="url(#a3)"/>
  <defs><marker id="a3" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#22c55e"/></marker></defs>

  <!-- Step 4 -->
  <rect x="560" y="30" width="120" height="100" rx="8" fill="#052e16" stroke="#22c55e" stroke-width="1.5"/>
  <circle cx="620" cy="55" r="14" fill="#22c55e"/>
  <text x="620" y="60" text-anchor="middle" fill="white" font-size="13" font-weight="bold">✓</text>
  <text x="620" y="82" text-anchor="middle" fill="#86efac" font-size="10">Match Created!</text>
  <text x="620" y="97" text-anchor="middle" fill="#94a3b8" font-size="9">Click "Control"</text>
  <text x="620" y="113" text-anchor="middle" fill="#64748b" font-size="9">to open panel</text>
</svg>
```

---

## 3️⃣ Archery Scoring — How Arrows Work

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 250" width="750" height="250">
  <rect width="750" height="250" fill="#0f0f1a" rx="12"/>

  <!-- Left: Admin Panel Buttons -->
  <rect x="20" y="20" width="280" height="210" rx="10" fill="#1a1a2e" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="160" y="45" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="bold">👨‍💼 Admin: Arrow Buttons</text>

  <!-- Score buttons row -->
  <text x="40" y="68" fill="#94a3b8" font-size="10">Team A (India):</text>
  <rect x="38" y="75" width="28" height="22" rx="4" fill="#4f46e5"/>
  <text x="52" y="90" text-anchor="middle" fill="white" font-size="10" font-weight="bold">X</text>
  <rect x="70" y="75" width="28" height="22" rx="4" fill="#4f46e5"/>
  <text x="84" y="90" text-anchor="middle" fill="white" font-size="10">10</text>
  <rect x="102" y="75" width="28" height="22" rx="4" fill="#4f46e5"/>
  <text x="116" y="90" text-anchor="middle" fill="white" font-size="10">9</text>
  <rect x="134" y="75" width="28" height="22" rx="4" fill="#4f46e5"/>
  <text x="148" y="90" text-anchor="middle" fill="white" font-size="10">8</text>
  <rect x="166" y="75" width="28" height="22" rx="4" fill="#4f46e5"/>
  <text x="180" y="90" text-anchor="middle" fill="white" font-size="10">7</text>
  <rect x="198" y="75" width="28" height="22" rx="4" fill="#dc2626"/>
  <text x="212" y="90" text-anchor="middle" fill="white" font-size="10">↩</text>

  <!-- Arrow display -->
  <rect x="38" y="105" width="240" height="30" rx="5" fill="#0f172a"/>
  <text x="48" y="118" fill="#94a3b8" font-size="9">Arrows: </text>
  <circle cx="105" cy="120" r="10" fill="#3b82f6"/>
  <text x="105" y="124" text-anchor="middle" fill="white" font-size="9" font-weight="bold">X</text>
  <circle cx="127" cy="120" r="10" fill="#3b82f6"/>
  <text x="127" y="124" text-anchor="middle" fill="white" font-size="9" font-weight="bold">9</text>
  <circle cx="149" cy="120" r="10" fill="#3b82f6"/>
  <text x="149" y="124" text-anchor="middle" fill="white" font-size="9" font-weight="bold">8</text>
  <text x="168" y="124" fill="#64748b" font-size="9">= 27 pts</text>

  <!-- Set points -->
  <text x="40" y="155" fill="#94a3b8" font-size="10">Set Points Tally:</text>
  <text x="40" y="173" fill="#fbbf24" font-size="11" font-weight="bold">S1: 2–0 🏆A</text>
  <text x="120" y="173" fill="#94a3b8" font-size="10">S2: 1–1 🤝</text>
  <text x="40" y="193" fill="#60a5fa" font-size="10">Total: 3 – 1</text>

  <!-- Next Set button -->
  <rect x="38" y="205" width="245" height="18" rx="5" fill="#16a34a"/>
  <text x="160" y="217" text-anchor="middle" fill="white" font-size="10" font-weight="bold">⏭️ End This Set — Move to Next</text>

  <!-- Arrow -->
  <path d="M 305 125 L 375 125" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#ya)"/>
  <defs><marker id="ya" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#fbbf24"/></marker></defs>
  <text x="340" y="115" text-anchor="middle" fill="#fbbf24" font-size="9">Real-time</text>
  <text x="340" y="138" text-anchor="middle" fill="#64748b" font-size="8">version++</text>

  <!-- Right: OBS Overlay -->
  <rect x="380" y="20" width="350" height="210" rx="10" fill="#111827" stroke="#22c55e" stroke-width="1.5"/>
  <text x="555" y="45" text-anchor="middle" fill="#86efac" font-size="12" font-weight="bold">📺 OBS Overlay (Viewer sees)</text>

  <!-- Scoreboard mock -->
  <rect x="400" y="55" width="310" height="55" rx="8" fill="#1e293b" stroke="#334155" stroke-width="1"/>
  <rect x="400" y="55" width="100" height="55" rx="8" fill="#3730a3"/>
  <text x="450" y="88" text-anchor="middle" fill="white" font-size="12" font-weight="bold">India</text>
  <text x="555" y="85" text-anchor="middle" fill="white" font-size="18" font-weight="bold">3 — 1</text>
  <rect x="610" y="55" width="100" height="55" rx="8" fill="#991b1b"/>
  <text x="660" y="88" text-anchor="middle" fill="white" font-size="12" font-weight="bold">Australia</text>

  <!-- Arrow dots on overlay -->
  <rect x="400" y="115" width="310" height="45" rx="6" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="555" y="130" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="bold">Set 2 Arrows</text>
  <!-- India arrows (blue) -->
  <circle cx="420" cy="145" r="9" fill="#3b82f6"/>
  <text x="420" y="149" text-anchor="middle" fill="white" font-size="8" font-weight="bold">X</text>
  <circle cx="435" cy="145" r="9" fill="#3b82f6"/>
  <text x="435" y="149" text-anchor="middle" fill="white" font-size="8">9</text>
  <circle cx="450" cy="145" r="9" fill="#3b82f6"/>
  <text x="450" y="149" text-anchor="middle" fill="white" font-size="8">8</text>
  <!-- Label -->
  <text x="550" y="149" text-anchor="middle" fill="#64748b" font-size="8">S1:2-0 S2:1-1</text>
  <!-- Australia arrows (red) -->
  <circle cx="660" cy="145" r="9" fill="#ef4444"/>
  <text x="660" y="149" text-anchor="middle" fill="white" font-size="8">9</text>
  <circle cx="675" cy="145" r="9" fill="#ef4444"/>
  <text x="675" y="149" text-anchor="middle" fill="white" font-size="8">8</text>
  <circle cx="690" cy="145" r="9" fill="#334155"/>
  <text x="690" y="149" text-anchor="middle" fill="#64748b" font-size="8">—</text>

  <!-- Labels -->
  <text x="400" y="180" fill="#60a5fa" font-size="9">🔵 India's arrows</text>
  <text x="555" y="180" text-anchor="middle" fill="#fbbf24" font-size="9">Past sets summary</text>
  <text x="700" y="180" text-anchor="end" fill="#f87171" font-size="9">Australia 🔴</text>
  <text x="555" y="218" text-anchor="middle" fill="#64748b" font-size="9">Score auto-updates every time you add an arrow</text>
</svg>
```

---

## 4️⃣ Score Calculation Logic (Archery)

| Situation | Team A Points | Team B Points | Result |
|---|---|---|---|
| Team A arrows total **> Team B** | **+2** | 0 | 🏆 A wins set |
| Team B arrows total **> Team A** | 0 | **+2** | 🏆 B wins set |
| Both totals **equal** | **+1** | **+1** | 🤝 Draw |

> **Main score** on overlay = **cumulative Set Points** (e.g. 4-2 means Team A won 2 sets, B won 1, drew 0)

---

## 5️⃣ OBS Setup

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 140" width="700" height="140">
  <rect width="700" height="140" fill="#0f0f1a" rx="12"/>

  <rect x="20" y="20" width="200" height="100" rx="8" fill="#1a1a2e" stroke="#6366f1" stroke-width="1.5"/>
  <text x="120" y="50" text-anchor="middle" fill="#a5b4fc" font-size="11" font-weight="bold">Step 1</text>
  <text x="120" y="70" text-anchor="middle" fill="#94a3b8" font-size="10">Dashboard → Match Card</text>
  <text x="120" y="88" text-anchor="middle" fill="#fbbf24" font-size="10">Click "OBS URL"</text>
  <text x="120" y="106" text-anchor="middle" fill="#64748b" font-size="9">Copies URL to clipboard</text>

  <path d="M 225 70 L 255 70" stroke="#6366f1" stroke-width="2" marker-end="url(#ob1)"/>
  <defs><marker id="ob1" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#6366f1"/></marker></defs>

  <rect x="260" y="20" width="200" height="100" rx="8" fill="#1a1a2e" stroke="#6366f1" stroke-width="1.5"/>
  <text x="360" y="50" text-anchor="middle" fill="#a5b4fc" font-size="11" font-weight="bold">Step 2</text>
  <text x="360" y="70" text-anchor="middle" fill="#94a3b8" font-size="10">OBS → Add Source</text>
  <text x="360" y="88" text-anchor="middle" fill="#fbbf24" font-size="10">Browser Source</text>
  <text x="360" y="106" text-anchor="middle" fill="#64748b" font-size="9">Paste the copied URL</text>

  <path d="M 465 70 L 495 70" stroke="#6366f1" stroke-width="2" marker-end="url(#ob2)"/>
  <defs><marker id="ob2" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#6366f1"/></marker></defs>

  <rect x="500" y="20" width="180" height="100" rx="8" fill="#052e16" stroke="#22c55e" stroke-width="1.5"/>
  <text x="590" y="50" text-anchor="middle" fill="#86efac" font-size="11" font-weight="bold">Step 3</text>
  <text x="590" y="70" text-anchor="middle" fill="#94a3b8" font-size="10">Width: 1920</text>
  <text x="590" y="88" text-anchor="middle" fill="#94a3b8" font-size="10">Height: 1080</text>
  <text x="590" y="106" text-anchor="middle" fill="#22c55e" font-size="9">✅ Done! Live overlay ready</text>
</svg>
```

---

## 6️⃣ Quick Reference

| Action | Where | Result on Overlay |
|---|---|---|
| Add arrow score (X/9/8...) | Admin → Archery Scoring | Arrow dot appears instantly |
| Click "End This Set" | Admin → Archery Scoring | Set points update, next set begins |
| Play Main Timer | Admin → Main Match Timer | Timer countdown appears |
| Start Extra Counter | Admin → Extra Counter | Yellow `+5:00` counter appears below score |
| Trigger Ad | Admin → Ad Controls | Full-screen ad plays on overlay |
| Reset Archery | Admin → Archery Scoring | All sets cleared, score reset to 0-0 |

---

*Auto-sync via MongoDB version polling — overlay updates within ~2 seconds of any admin action.*
