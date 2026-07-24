# 🎬 ShooraScore — Cloudinary Ads + Version Realtime Overlay (FINAL MD)

> Purpose: Build a FREE, production-ready system where
- Scores update in near real-time (version polling)
- Ads/animations (video/gif/image) play in OBS overlay
- Media stored on Cloudinary, DB stays lightweight

---

# 🎯 FINAL STACK

- Next.js (Frontend + API)
- Vercel (Hosting)
- MongoDB Atlas (Database)
- Cloudinary (Media storage)
- OBS (Display)

❌ No Pusher
❌ No PHP
❌ No WebSocket server

---

# 🧠 CORE IDEA

1. Score update → DB save + version++
2. Overlay checks version every 2 sec
3. If changed → fetch new data
4. If mode = animation → play Cloudinary media

---

# ⚙️ ARCHITECTURE

```
Admin Panel
   ↓
API (Vercel)
   ↓
MongoDB (match + version)
   ↓
Overlay (OBS)
   ↓
Version Polling (2 sec)
```

---

# 🧩 DATABASE DESIGN

## Match Collection

```
{
  matchId: "match-1",
  teamA: { name: "A", score: 10 },
  teamB: { name: "B", score: 8 },

  mode: "live", // live | animation

  activeAd: null,

  version: 1
}
```

---

## Animation Collection

```
{
  matchId: "match-1",
  name: "Sponsor Ad",
  type: "video",
  url: "https://res.cloudinary.com/.../video/upload/ad.mp4",
  publicId: "ads/ad1",
  duration: 5000,
  autoReturn: true
}
```

---

# ⚡ VERSION REALTIME SYSTEM

## Update Flow

```
POST /api/updateScore
   ↓
Update score
   ↓
version++
```

---

## Overlay Polling

```
Every 2 sec:
   ↓
GET /api/version
   ↓
If changed:
   ↓
GET /api/match
   ↓
Update UI
```

---

# 🎬 CLOUDINARY ADS SYSTEM

## Upload Flow

```
Admin uploads media
   ↓
Cloudinary stores file
   ↓
MongoDB stores URL only
```

---

## Trigger Ad

```
POST /api/triggerAd
   ↓
mode = animation
activeAd = {...}
version++
```

---

# 🎥 OVERLAY LOGIC

```
if (mode === "animation") {
  play full screen video/image
} else {
  show scoreboard
}
```

---

# 🖥️ OBS OVERLAY

URL:

```
/overlay/[matchId]
```

Settings:
- 1920x1080
- Transparent background

---

# ⚡ AUTO RETURN SYSTEM

## Video

```
onEnded → return to live
```

## Image/GIF

```
setTimeout(duration)
```

---

# 💡 CLOUDINARY OPTIMIZATION

Use:

```
f_auto,q_auto
```

Example:

```
https://res.cloudinary.com/.../video/upload/f_auto,q_auto/ad.mp4
```

---

# 🔥 ADVANCED FEATURES

## Queue System

```
queue: [ad1, ad2]
```

## Interval Ads

```
Every X minutes → trigger
```

## Event Animations

- Goal
- Wicket
- High score

---

# ⚠️ PERFORMANCE RULES

## ✅ DO

- 2 sec polling
- Version check first
- Optimized media

## ❌ DON’T

- 1 sec polling (heavy)
- Store media in DB
- Use large files

---

# 🏁 FINAL RESULT

- FREE system
- Near real-time updates
- OBS ready overlay
- Cloudinary powered ads
- SaaS ready architecture

---

# 🚀 FINAL LINE

👉 "Version polling + Cloudinary = best free realtime + ads system" 🔥

