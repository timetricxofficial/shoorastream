# 🏆 ShooraScore SaaS — Complete Tasks & Flow (AI Agent Ready)

> This document defines **every feature, page, API, and flow** required to build the full SaaS platform.

---

# 🎯 PRODUCT OVERVIEW ✅

A SaaS platform where:
- Users sign up/login ✅
- Create and manage matches ✅
- Control live scoring ✅
- Generate OBS overlay link ✅
- Play ads/animations ✅
- Show Live Player Profiles & Headshots ✅
- All updates reflect in near real-time ✅

---

# 🧠 SYSTEM MODULES ✅

1. Authentication System ✅
2. User Dashboard ✅
3. Match Management ✅
4. Scoring Engine ✅
5. Overlay System (OBS) ✅
6. Ads & Animation System ✅
7. Realtime (Version Polling) ✅
8. High-End Canvas & Player Management ✅
9. Archery Leaderboard System (PLANNED)
10. Match Highlights Module (PLANNED)

---

# 🔐 AUTHENTICATION SYSTEM ✅

## Pages

### 1. Signup Page ✅

Fields:
- Name
- Email
- Password

Flow:
```
User enters data
→ POST /api/signup
→ Hash password
→ Save user in DB
→ Redirect to login
```

---

### 2. Login Page ✅

Fields:
- Email
- Password

Flow:
```
User login
→ POST /api/login
→ Validate credentials
→ Create session/JWT
→ Redirect to dashboard
```

---

# 🧑‍💻 DASHBOARD ✅

## Page: /dashboard ✅

Features:
- List of matches ✅
- Create new match button (Expanded sports selection) ✅
- Delete match ✅

Flow:
```
GET /api/matches (userId)
→ Show list
```

---

# 🎯 MATCH CREATION ✅

## Page: /create-match ✅

Fields:
- Sport type (All major sports included) ✅
- Team A name ✅
- Team B name ✅

Flow:
```
POST /api/createMatch
→ Save match in DB
→ Redirect to scoring panel
```

---

# 🎮 SCORING PANEL ✅

## Page: /match/[matchId] ✅

Features:
- Dynamic buttons (based on sport) ✅
- Score update ✅
- Timer control
- Play ad button ✅
- Team Manager Tabs (Upload Logos & Players) ✅

Flow:
```
Click score button
→ POST /api/updateScore
→ Update DB
→ version++
```

---

# ⚡ REALTIME SYSTEM (VERSION) ✅

## Logic

```
Every 2 sec:
→ GET /api/version
→ If changed:
→ GET /api/match
→ Update UI
```

---

# 🎥 OVERLAY SYSTEM (OBS) ✅

## Page: /overlay/[matchId] ✅

Features:
- Transparent UI ✅
- Top scoreboard (Snap-aligned from Canvas) ✅
- Fullscreen animation mode (Ads) ✅
- High-End Player Profile glassmorphism effect ✅

Flow:
```
Load match data
→ Start polling
→ Update UI
```

---

# 🎬 ADS & ANIMATION SYSTEM ✅

## Upload Flow ✅

```
Admin uploads media (Logs/Photos/Ads)
→ POST /api/upload
→ Upload to Cloudinary directly
→ Save URL in DB
```

---

## Play Ad Flow ✅

```
Click play ad
→ POST /api/triggerAd
→ mode = animation (or playerProfile)
→ version++
```

---

## Overlay Behavior ✅

```
if mode = animation (or playerProfile)
→ play video / show player
→ onEnd / timeout → return to live
```

---

# 🧩 DATABASE STRUCTURE ✅

## Users ✅

```
{
  userId,
  name,
  email,
  passwordHash
}
```

---

## Matches ✅

```
{
  matchId,
  userId,
  teamA: { name, logoUrl, players, score },
  teamB: { name, logoUrl, players, score },
  mode,
  activeAd,
  activePlayerProfile,
  overlayPosition,
  version
}
```

---

## Animations ✅

```
{
  matchId,
  url,
  type,
  duration
}
```

---

# 🧑‍💻 API LIST ✅

## Auth APIs ✅
- POST /api/signup
- POST /api/login

## Match APIs ✅
- POST /api/createMatch
- GET /api/matches
- GET /api/match
- POST /api/matches/[matchId]/updateTeam

## Score APIs ✅
- POST /api/updateScore

## Realtime APIs ✅
- GET /api/version

## Ads & Asset APIs ✅
- POST /api/upload
- POST /api/triggerAd

---

# ⚙️ FULL USER FLOW ✅

```
User signup/login
→ Dashboard
→ Create match
→ Open scoring panel & add team assets
→ Update score
→ OBS overlay auto update
→ Play ads & Showcase Players
```

---

# 🚀 BUILD ORDER (IMPORTANT) ✅

1. Auth system ✅
2. DB setup ✅
3. Match APIs ✅
4. Scoring panel ✅
5. Overlay page ✅
6. Version polling ✅
7. Ads & Interactive Systems ✅

---

# ⚠️ IMPORTANT RULES

## DO
- Always update DB first
- Always increment version
- Keep UI lightweight

## DON'T
- Use polling < 2 sec
- Store media in DB

---

# 🏁 FINAL RESULT ✅

- SaaS ready system ✅
- Multi-user support ✅
- OBS integration ✅
- Premium Sports Engine UI ✅
- Ads monetization ready ✅

---

# 🔥 FINAL LINE

👉 "Complete SaaS system ready for AI agent execution"

---

# 📊 LEADERBOARD SYSTEM (PLANNED)

## Logic
- GET /api/matches/[matchId]/stats (Generate summary)
- Display full set-by-set scorecard on overlay
- Show cumulative vs set-point totals

---

# 🎥 HIGHLIGHTS & REPLAYS (PLANNED)

## Logic
- Trigger a "Highlights" lower-third or fullscreen animation
- Support for custom highlight titles
- Dynamic OBS transition for replay moments
- Optional: Video clip integration for specific shots
