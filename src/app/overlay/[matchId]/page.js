"use client";

import { useState, useEffect, useRef, use, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";

export default function OverlayPage({ params }) {
  return (
    <Suspense fallback={<div className="overlay-container" />}>
      <OverlayContent params={params} />
    </Suspense>
  );
}

function OverlayContent({ params }) {
  const { matchId } = use(params);
  const searchParams = useSearchParams();
  const ratioParam = searchParams.get("ratio") || "1920x1080";
  const [ow, oh] = ratioParam.split("x").map(Number);
  
  const [match, setMatch] = useState(null);
  const [lastVersion, setLastVersion] = useState(0);
  const [showAd, setShowAd] = useState(false);
  const [showPlayerProfile, setShowPlayerProfile] = useState(false);
  const [activePlayerPayload, setActivePlayerPayload] = useState(null);
  const [displayTime, setDisplayTime] = useState(0);
  const [displayExtraTime, setDisplayExtraTime] = useState(0);
  const videoRef = useRef(null);

  // Fetch full match data
  const fetchMatchData = async () => {
    try {
      const res = await fetch(`/api/matches/${matchId}/data`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.match) {
        setMatch({
          ...data.match,
          timer: data.match.timer || { initialSeconds: 0, remainingSeconds: 0, isRunning: false, updatedAt: new Date() },
          extraTimer: data.match.extraTimer || { initialSeconds: 0, remainingSeconds: 0, isRunning: false, updatedAt: new Date() }
        });
        setLastVersion(data.match.version);
      }

      if (data.match.mode === "animation" && data.match.activeAd) {
        setShowAd(true);
        setShowPlayerProfile(false);

        // Auto return for images/GIFs
        if (
          data.match.activeAd.mediaType !== "video" &&
          data.match.activeAd.autoReturn
        ) {
          setTimeout(async () => {
             // Return mode to 'live'
            await fetch(`/api/matches/${matchId}/data`, { method: "POST" });
            setShowAd(false);
          }, data.match.activeAd.duration || 5000);
        }
      } else if (data.match.mode === "playerProfile" && data.match.activePlayerProfile) {
         setShowAd(false);
         setShowPlayerProfile(true);
         
         const teamId = data.match.activePlayerProfile.teamId;
         const playerId = data.match.activePlayerProfile.playerId;
         const team = data.match[teamId];
         const player = team?.players?.find(p => p.id === playerId);
         
         if (player) {
            setActivePlayerPayload({
               teamName: team.name,
               teamLogo: team.logoUrl,
               playerName: player.name,
               playerPhoto: player.photoUrl,
               playerStats: player.stats
            });

            // Auto return to live
            setTimeout(async () => {
               await fetch(`/api/matches/${matchId}/data`, { method: "POST" });
               setShowPlayerProfile(false);
            }, data.match.activePlayerProfile.duration || 8000);
         }
      } else {
        setShowAd(false);
        setShowPlayerProfile(false);
      }
    } catch (err) {
      console.error("Fetch match error:", err);
    }
  };

  // Version polling — every 2 seconds
  useEffect(() => {
    fetchMatchData(); // Initial fetch

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/matches/${matchId}/version`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();

        if (data.version !== lastVersion) {
          fetchMatchData();
        }
      } catch (err) {
        console.error("Version poll error:", err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [matchId, lastVersion]);

  // Handle video end — auto return to live
  const handleVideoEnd = async () => {
    try {
      await fetch(`/api/matches/${matchId}/data`, { method: "POST" });
      setShowAd(false);
    } catch (err) {
      console.error("Return to live error:", err);
    }
  };

  // Timer Tick Logic
  useEffect(() => {
    if (!match?.timer) return;

    const calculateRemaining = () => {
      if (!match.timer.isRunning) {
        return match.timer.remainingSeconds;
      }
      const now = new Date();
      const lastUpdate = new Date(match.timer.updatedAt);
      const diffInSeconds = Math.floor((now - lastUpdate) / 1000);
      return Math.max(0, match.timer.remainingSeconds - diffInSeconds);
    };

    setDisplayTime(calculateRemaining());

    if (match.timer.isRunning) {
      const interval = setInterval(() => {
        const remaining = calculateRemaining();
        setDisplayTime(remaining);
        
        // Auto-pause when hits 0 if needed (optional)
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [match?.timer]);

  // Extra Timer Tick Logic
  useEffect(() => {
    // If extraTimer doesn't exist, we can't do much. 
    // We set it to 0 and wait for updates.
    if (!match?.extraTimer) {
      setDisplayExtraTime(0);
      return;
    }

    const calculateRemaining = () => {
      if (!match.extraTimer.isRunning) {
        return match.extraTimer.remainingSeconds || 0;
      }
      const now = new Date();
      const lastUpdate = new Date(match.extraTimer.updatedAt || now);
      const diffInSeconds = Math.floor((now - lastUpdate) / 1000);
      return Math.max(0, (match.extraTimer.remainingSeconds || 0) - diffInSeconds);
    };

    const remaining = calculateRemaining();
    setDisplayExtraTime(remaining);

    if (match.extraTimer.isRunning) {
      const interval = setInterval(() => {
        const currentRemaining = calculateRemaining();
        setDisplayExtraTime(currentRemaining);
        
        // Auto-stop ONLY if it hits 0 after having a value
        if (currentRemaining <= 0 && match.extraTimer.remainingSeconds > 0) {
           fetch(`/api/matches/${matchId}/updateTimer`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "stop", target: "extraTimer" }),
          });
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [match?.extraTimer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!match) {
    return <div className="overlay-container" />;
  }

  return (
    <div 
      className="overlay-container" 
      style={{ 
        overflow: "hidden",
        width: `${ow || 1920}px`,
        height: `${oh || 1080}px`,
      }}
    >
      <AnimatePresence mode="wait">
        {/* Full-Screen Ad with Fade-in / Fade-out */}
        {showAd && match.activeAd && (
          <motion.div
            key="fullscreen-ad"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="overlay-fullscreen-ad"
          >
            {match.activeAd.mediaType === "video" ? (
              <video
                ref={videoRef}
                src={match.activeAd.url}
                autoPlay
                muted={false}
                onEnded={handleVideoEnd}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <img
                src={match.activeAd.url}
                alt={match.activeAd.name || "Ad"}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {/* Scoreboard — hidden only if Full screen ad is showing */}
        {!showAd && (
          <motion.div
            key="scoreboard"
            initial={{ opacity: 0, scale: 0.95, x: "-50%", y: "-50%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, x: "-50%", y: "-50%" }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="overlay-scoreboard"
            style={{ 
              position: "absolute",
              left: `${match.overlayPosition?.x ?? 50}%`,
              top: `${match.overlayPosition?.y ?? (oh > ow ? 5 : 10)}%`,
              transform: `translateX(-50%) scale(${(oh >= ow ? 1.5 : 1) * (match.overlayPosition?.scale ?? 1)})`,
              transformOrigin: "top center"
            }}
          >
            <div className="overlay-team overlay-team-a" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {match.teamA.logoUrl && <img src={match.teamA.logoUrl} alt="A" style={{ width: "24px", height: "24px", objectFit: "contain" }} />}
              {match.teamA.name}
            </div>
            <div className="overlay-score-center">
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span>{match.teamA.score} — {match.teamB.score}</span>
                {/* Main Match Timer — Only show if running */}
                {match.timer && match.timer.isRunning && (
                  <span style={{ 
                    fontSize: "1.4rem", 
                    color: "#ffffff", 
                    fontWeight: 900, 
                    marginTop: "2px",
                    textShadow: "0 0 10px rgba(99, 102, 241, 0.4)" 
                  }}>
                    {formatTime(displayTime)}
                  </span>
                )}
                
                {/* Extra Counter (Yellow Highlight) — Only show if running or has value */}
                {match.extraTimer && match.extraTimer.isRunning && displayExtraTime > 0 && (
                   <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    style={{ 
                      fontSize: "1.1rem", 
                      color: "#fbbf24", 
                      fontWeight: 900, 
                      marginTop: "6px", 
                      background: "rgba(0,0,0,0.7)",
                      padding: "4px 14px",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      border: "1px solid rgba(251, 191, 36, 0.4)",
                      boxShadow: "0 6px 16px rgba(0,0,0,0.5)"
                    }}
                   >
                    <span style={{ fontSize: "0.9rem", opacity: 0.9 }}>+</span>
                    {formatTime(displayExtraTime)}
                   </motion.div>
                )}
              </div>
            </div>
            <div className="overlay-team overlay-team-b" style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexDirection: "row-reverse" }}>
              {match.teamB.logoUrl && <img src={match.teamB.logoUrl} alt="B" style={{ width: "24px", height: "24px", objectFit: "contain" }} />}
              {match.teamB.name}
            </div>

            {/* Archery Details (Arrows & Sets) */}
            {match.archery && (() => {
              const archerySet = match.archery.sets?.[match.archery.currentSetIndex] || { teamA: [], teamB: [], teamASetPoints: 0, teamBSetPoints: 0 };
              const teamAArrows = archerySet.teamA || [];
              const teamBArrows = archerySet.teamB || [];

              return (
                <div style={{ 
                  position: "absolute", 
                  top: "100%", 
                  left: 0, 
                  right: 0, 
                  background: "rgba(8, 10, 20, 0.96)", 
                  backdropFilter: "blur(12px)",
                  padding: "10px 14px",
                  borderBottomLeftRadius: "12px",
                  borderBottomRightRadius: "12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderTop: "none",
                  fontSize: "0.8rem",
                  color: "white",
                  boxShadow: "0 12px 32px rgba(0,0,0,0.45)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                      <span style={{ color: "#fbbf24", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: "0.68rem" }}>
                        Set {match.archery.currentSetIndex + 1}
                      </span>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        {teamAArrows.map((a, i) => (
                          <span key={`a-${i}`} style={{ width: "22px", height: "22px", background: "#3b82f6", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.72rem", color: "#fff" }}>{a === 10 ? "X" : a === 0 ? "M" : a}</span>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 900, fontSize: "0.95rem" }}>
                      <span style={{ color: "#60a5fa" }}>{archerySet.teamASetPoints}</span>
                      <span style={{ color: "#ffffff", opacity: 0.9 }}>-</span>
                      <span style={{ color: "#f87171" }}>{archerySet.teamBSetPoints}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {teamBArrows.map((a, i) => (
                          <span key={`b-${i}`} style={{ width: "22px", height: "22px", background: "#ef4444", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.72rem", color: "#fff" }}>{a === 10 ? "X" : a === 0 ? "M" : a}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "6px" }}>
                    {match.archery.sets.map((s, idx) => (
                      <div key={idx} style={{ opacity: idx === match.archery.currentSetIndex ? 1 : 0.55, display: "flex", gap: "5px", alignItems: "center", padding: "2px 6px", borderRadius: "999px", background: idx === match.archery.currentSetIndex ? "rgba(251, 191, 36, 0.12)" : "transparent" }}>
                        <span style={{ fontSize: "0.62rem", letterSpacing: "0.05em", textTransform: "uppercase", opacity: 0.8 }}>S{idx + 1}</span>
                        <span style={{ fontWeight: 800, color: "#60a5fa" }}>{s.teamASetPoints}</span>
                        <span style={{ opacity: 0.7 }}>-</span>
                        <span style={{ fontWeight: 800, color: "#f87171" }}>{s.teamBSetPoints}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
         {/* Live Player Profile Lower-Third Highlight */}
         {showPlayerProfile && activePlayerPayload && (
            <motion.div
               key="playerProfile"
               initial={{ opacity: 0, x: -100, y: 50 }}
               animate={{ opacity: 1, x: 0, y: 0 }}
               exit={{ opacity: 0, x: -100, y: 50 }}
               transition={{ type: "spring", bounce: 0.3, duration: 0.8 }}
               style={{
                  position: "absolute",
                  bottom: "10%",
                  left: "5%",
                  background: "rgba(10, 10, 15, 0.85)",
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "16px",
                  padding: "1rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "1.5rem",
                  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.5)",
                  maxWidth: "500px"
               }}
            >
               {activePlayerPayload.playerPhoto && (
                  <img 
                     src={activePlayerPayload.playerPhoto} 
                     alt={activePlayerPayload.playerName} 
                     style={{ width: "90px", height: "90px", borderRadius: "12px", objectFit: "cover", boxShadow: "0 4px 10px rgba(0,0,0,0.5)" }} 
                  />
               )}
               <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                     {activePlayerPayload.teamLogo && (
                        <img 
                           src={activePlayerPayload.teamLogo} 
                           alt={activePlayerPayload.teamName} 
                           style={{ width: "20px", height: "20px", objectFit: "contain" }} 
                        />
                     )}
                     <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>
                        {activePlayerPayload.teamName}
                     </span>
                  </div>
                  <h2 style={{ fontSize: "1.75rem", fontWeight: 800, margin: 0, color: "var(--color-text-accent)", lineHeight: 1.1 }}>
                     {activePlayerPayload.playerName}
                  </h2>
                  {activePlayerPayload.playerStats && (
                     <div style={{ background: "var(--color-brand)", color: "var(--color-bg-deepest)", fontWeight: 800, padding: "0.2rem 0.6rem", borderRadius: "4px", display: "inline-block", fontSize: "0.85rem", marginTop: "0.25rem", width: "fit-content" }}>
                        {activePlayerPayload.playerStats}
                     </div>
                  )}
               </div>
            </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
