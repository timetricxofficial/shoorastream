"use client";

import { useState, useEffect, use, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import TeamManagerModule from "./TeamManagerModule";
import {
  Zap,
  Home,
  ArrowLeft,
  Plus,
  Minus,
  PlayCircle,
  Radio,
  Monitor,
  Copy,
  Check,
  Image as ImageIcon,
  Film,
  RotateCcw,
  LogOut,
} from "lucide-react";

export default function MatchControlPage({ params }) {
  const { matchId } = use(params);
  const router = useRouter();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedArrow, setSelectedArrow] = useState(null); // { team: 'teamA'|'teamB', index, value }
  const [copied, setCopied] = useState(false);
  const [adForm, setAdForm] = useState({
    name: "",
    type: "video",
    url: "",
    duration: 5000,
  });
  const [showAdPanel, setShowAdPanel] = useState(false);
  const [triggeringAd, setTriggeringAd] = useState(false);
  const [activeTab, setActiveTab] = useState("match"); // "match", "teamA", "teamB"
  const [timerMinutes, setTimerMinutes] = useState("");
  const [extraValue, setExtraValue] = useState("");
  const [extraType, setExtraType] = useState("seconds"); // "seconds" or "minutes"
  const [selectedRatio, setSelectedRatio] = useState("1920x1080");
  const [customWidth, setCustomWidth] = useState("1920");
  const [customHeight, setCustomHeight] = useState("1080");
  const [isCustomRatio, setIsCustomRatio] = useState(false);

  const fetchMatch = async () => {
    try {
      const res = await fetch(`/api/matches/${matchId}/data`);
      if (!res.ok) {
        router.push("/dashboard");
        return;
      }
      const data = await res.json();
      setMatch(data.match);
    } catch (err) {
      console.error("Fetch match error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatch();
    // Poll for updates every 3 seconds to keep admin UI in sync
    const interval = setInterval(fetchMatch, 3000);
    return () => clearInterval(interval);
  }, [matchId]);

  const updateScore = async (team, action) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/matches/${matchId}/updateScore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team, action }),
      });
      if (res.ok) {
        const data = await res.json();
        setMatch((prev) => ({
          ...prev,
          teamA: data.teamA,
          teamB: data.teamB,
          version: data.version,
        }));
      }
    } catch (err) {
      console.error("Score update error:", err);
    } finally {
      setUpdating(false);
    }
  };

  const triggerAd = async (e) => {
    e.preventDefault();
    setTriggeringAd(true);
    try {
      await fetch(`/api/matches/${matchId}/triggerAd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: adForm.name || "Ad Break",
          type: adForm.type,
          url: adForm.url,
          duration: parseInt(adForm.duration) || 5000,
          autoReturn: true,
        }),
      });
      setShowAdPanel(false);
      toast.success("Ad sequence triggered!");
      fetchMatch();
    } catch (err) {
      toast.error("Failed to trigger ad.");
      console.error("Trigger ad error:", err);
    } finally {
      setTriggeringAd(false);
    }
  };

  const handleTimerAction = async (action, value) => {
    try {
      const body = { action };
      if (action === "set") body.seconds = parseInt(value) * 60;
      
      const res = await fetch(`/api/matches/${matchId}/updateTimer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      
      if (res.ok) {
        toast.success("Timer updated!");
        fetchMatch();
      }
    } catch (err) {
      toast.error("Timer update failed.");
      console.error("Timer action error:", err);
    }
  };

  const handleArcheryAction = async (action, team, score) => {
    try {
      setUpdating(true);
      const res = await fetch(`/api/matches/${matchId}/updateArchery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, team, score }),
      });
      if (res.ok) {
        toast.success("Archery updated");
        fetchMatch();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Update failed");
      }
    } catch (err) {
      toast.error("Archery update failed");
      console.error("Archery error:", err);
    } finally {
      setUpdating(false);
    }
  };

  const handleExtraTimerAction = async (action, val, type) => {
    try {
      const body = { action, target: "extraTimer" };
      if (action === "set") {
        body.seconds = type === "minutes" ? parseInt(val) * 60 : parseInt(val);
      }
      
      const res = await fetch(`/api/matches/${matchId}/updateTimer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      
      if (res.ok) {
        toast.success("Counter updated!");
        fetchMatch();
      }
    } catch (err) {
      toast.error("Counter update failed.");
      console.error("Extra timer error:", err);
    }
  };

  const returnToLive = async () => {
    try {
      await fetch(`/api/matches/${matchId}/data`, { method: "POST" });
      fetchMatch();
    } catch (err) {
      console.error("Return to live error:", err);
    }
  };

  const copyOverlayUrl = () => {
    const ratioStr = isCustomRatio ? `${customWidth}x${customHeight}` : selectedRatio;
    const url = `${window.location.origin}/overlay/${matchId}?ratio=${ratioStr}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("URL Copied to Clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    document.cookie = "token=; path=/; max-age=0";
    router.push("/login");
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--color-bg-deepest)",
        }}
      >
        <div className="skeleton" style={{ width: "300px", height: "200px" }} />
      </div>
    );
  }

  if (!match) return null;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Zap size={18} />
          </div>
          <span className="sidebar-logo-text">ShooraStream</span>
        </div>

        <p className="sidebar-section-title">Navigation</p>
        <Link href="/dashboard" className="sidebar-link">
          <Home size={20} />
          <span>Dashboard</span>
        </Link>

        <p className="sidebar-section-title">Current Match</p>
        <div className="sidebar-link active">
          <Radio size={18} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {match.teamA.name} vs {match.teamB.name}
          </span>
        </div>

        <Link href={`/match/${matchId}/canvas?ratio=${isCustomRatio ? `${customWidth}x${customHeight}` : selectedRatio}`} className="sidebar-link">
          <Monitor size={18} />
          <span>Open Canvas</span>
        </Link>
        <div style={{ marginTop: "auto" }}>
          <button className="sidebar-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "2rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Link href="/dashboard">
              <button className="btn-neon btn-neon-secondary" style={{ padding: "0.5rem 0.75rem" }}>
                <ArrowLeft size={18} />
              </button>
            </Link>
            <div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                Scoring Panel
              </h1>
              <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
                Control scores and manage ads for this match
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            {match.mode === "live" ? (
              <span className="live-badge">LIVE</span>
            ) : (
              <span
                style={{
                  padding: "0.3rem 0.75rem",
                  borderRadius: "999px",
                  background: "var(--color-accent-soft)",
                  color: "var(--color-accent-primary)",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                }}
              >
                AD PLAYING
              </span>
            )}
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--color-text-muted)",
                background: "var(--color-bg-card)",
                padding: "0.3rem 0.75rem",
                borderRadius: "999px",
              }}
            >
              v{match.version}
            </span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "1.5rem", alignItems: "start" }}>
          {/* Left: Dynamic Tab Area */}
          <div>
            {/* Tabs Header */}
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem" }}>
               <button 
                  onClick={() => setActiveTab("match")} 
                  className={`btn-neon ${activeTab==="match" ? "btn-neon-primary" : "btn-neon-secondary"}`}
                  style={{ flex: 1, padding: "0.6rem" }}
               >
                  🎮 Live Controls
               </button>
               <button 
                  onClick={() => setActiveTab("teamA")} 
                  className={`btn-neon ${activeTab==="teamA" ? "btn-neon-primary" : "btn-neon-secondary"}`}
                  style={{ flex: 1, padding: "0.6rem" }}
               >
                  🛡️ Manage {match.teamA.name}
               </button>
               <button 
                  onClick={() => setActiveTab("teamB")} 
                  className={`btn-neon ${activeTab==="teamB" ? "btn-neon-primary" : "btn-neon-secondary"}`}
                  style={{ flex: 1, padding: "0.6rem" }}
               >
                  🛡️ Manage {match.teamB.name}
               </button>
            </div>

            {/* TAB CONTENT */}
            {activeTab === "match" && (
              <>
            {/* Hero Scoreboard */}
            <motion.div
              className="hero-banner"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginBottom: "1.5rem" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                {/* Team A */}
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem", color: "var(--color-text-accent)" }}>
                    {match.teamA.name}
                  </p>
                  <div className="score-display">{match.teamA.score}</div>
                  {/* Only show +/- for non-archery sports */}
                  {match.sportType !== "archery" && (
                    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", justifyContent: "center" }}>
                      <button className="btn-neon btn-neon-danger" style={{ padding: "0.75rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={() => updateScore("teamA", "decrement")} disabled={updating}>
                        <Minus size={20} />
                        <span>Minus</span>
                      </button>
                      <button className="btn-neon btn-neon-success" style={{ padding: "0.75rem 1.25rem" }} onClick={() => updateScore("teamA", "increment")} disabled={updating}>
                        <Plus size={20} />
                      </button>
                    </div>
                  )}
                  {match.sportType === "archery" && (
                    <p style={{ fontSize: "0.7rem", color: "#fbbf24", marginTop: "0.5rem", opacity: 0.8 }}>Total Points (Live)</p>
                  )}
                </div>

                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 900,
                    color: "var(--color-text-muted)",
                  }}
                >
                  VS
                </div>

                {/* Team B */}
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem", color: "var(--color-text-accent)" }}>
                    {match.teamB.name}
                  </p>
                  <div className="score-display">{match.teamB.score}</div>
                  {/* Only show +/- for non-archery sports */}
                  {match.sportType !== "archery" && (
                    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", justifyContent: "center" }}>
                      <button className="btn-neon btn-neon-danger" style={{ padding: "0.75rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={() => updateScore("teamB", "decrement")} disabled={updating}>
                        <Minus size={20} />
                        <span>Minus</span>
                      </button>
                      <button className="btn-neon btn-neon-success" style={{ padding: "0.75rem 1.25rem" }} onClick={() => updateScore("teamB", "increment")} disabled={updating}>
                        <Plus size={20} />
                      </button>
                    </div>
                  )}
                  {match.sportType === "archery" && (
                    <p style={{ fontSize: "0.7rem", color: "#fbbf24", marginTop: "0.5rem", opacity: 0.8 }}>Total Points (Live)</p>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Archery Scoring Section — ONLY for archery sport */}
            {match.sportType === "archery" && (
              <div className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", border: "1px solid rgba(251, 191, 36, 0.2)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                  <h3 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#fbbf24" }}>🎯 Archery Scoring — Set {(match.archery?.currentSetIndex ?? 0) + 1}</h3>
                  <button 
                    className="btn-neon btn-neon-secondary" 
                    onClick={() => handleArcheryAction("resetArchery")}
                    style={{ fontSize: "0.7rem", padding: "4px 10px" }}
                  >
                    Reset All
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  {/* Team A Arrows */}
                  <div>
                    <p style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>{match.teamA.name}</p>
                    <div style={{ display: "flex", gap: "4px", marginBottom: "1rem", flexWrap: "wrap" }}>
                      {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(s => (
                        <button 
                          key={s} 
                          className="btn-neon btn-neon-primary" 
                          style={{ padding: "8px", minWidth: "35px", fontSize: "0.8rem" }}
                          onClick={() => handleArcheryAction("addArrow", "teamA", s)}
                          disabled={updating}
                        >
                          {s === 10 ? "X" : s === 0 ? "M" : s}
                        </button>
                      ))}
                      <button 
                        className="btn-neon btn-neon-danger"
                        style={{ padding: "8px 12px", minWidth: "60px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "4px" }}
                        onClick={() => handleArcheryAction("undoArrow", "teamA")}
                        disabled={updating}
                      >
                        <span>↩ Undo</span>
                      </button>
                    </div>
                    <div style={{ background: "rgba(0,0,0,0.3)", padding: "10px", borderRadius: "8px", minHeight: "38px" }}>
                      <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>Arrows: </span>
                      {match.archery?.sets[match.archery.currentSetIndex]?.teamA.map((a, i) => (
                        <span key={i} style={{ display: "inline-flex", alignItems: "center", marginRight: "8px" }}>
                          <button
                            onClick={() => setSelectedArrow({ team: "teamA", index: i, value: a })}
                            className="btn-neon"
                            style={{ fontWeight: 800, color: "#fbbf24", minWidth: "28px", height: "28px", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0 8px" }}
                            disabled={updating}
                          >
                            {a === 10 ? "X" : a === 0 ? "M" : a}
                          </button>

                          {selectedArrow && selectedArrow.team === "teamA" && selectedArrow.index === i && (
                            <div style={{ display: "inline-flex", gap: "6px", marginLeft: "6px", alignItems: "center" }}>
                              <button className="btn-neon btn-neon-danger" style={{ padding: "6px" }} onClick={async () => {
                                await handleArcheryAction("removeArrowByValue", "teamA", a);
                                setSelectedArrow(null);
                              }} disabled={updating}>Remove</button>
                              <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", maxWidth: "220px" }}>
                                {[10,9,8,7,6,5,4,3,2,1,0].map(v => (
                                  <button key={v} className="btn-neon" style={{ padding: "6px", minWidth: "28px" }} onClick={async () => {
                                    await handleArcheryAction("removeArrowByValue", "teamA", a);
                                    await handleArcheryAction("addArrow", "teamA", v);
                                    setSelectedArrow(null);
                                  }} disabled={updating}>{v === 10 ? "X" : v === 0 ? "M" : v}</button>
                                ))}
                              </div>
                            </div>
                          )}
                        </span>
                      ))}
                      {match.archery?.sets[match.archery.currentSetIndex]?.teamA.length > 0 && (
                        <span style={{ fontSize: "0.75rem", opacity: 0.6, marginLeft: "4px" }}>
                          = {match.archery.sets[match.archery.currentSetIndex].teamA.reduce((a, b) => a + b, 0)} pts
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Team B Arrows */}
                  <div>
                    <p style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>{match.teamB.name}</p>
                    <div style={{ display: "flex", gap: "4px", marginBottom: "1rem", flexWrap: "wrap" }}>
                      {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(s => (
                        <button 
                          key={s} 
                          className="btn-neon btn-neon-primary" 
                          style={{ padding: "8px", minWidth: "35px", fontSize: "0.8rem" }}
                          onClick={() => handleArcheryAction("addArrow", "teamB", s)}
                          disabled={updating}
                        >
                          {s === 10 ? "X" : s === 0 ? "M" : s}
                        </button>
                      ))}
                      <button 
                        className="btn-neon btn-neon-danger"
                        style={{ padding: "8px 12px", minWidth: "60px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "4px" }}
                        onClick={() => handleArcheryAction("undoArrow", "teamB")}
                        disabled={updating}
                      >
                        <span>↩ Undo</span>
                      </button>
                    </div>
                    <div style={{ background: "rgba(0,0,0,0.3)", padding: "10px", borderRadius: "8px", minHeight: "38px" }}>
                      <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>Arrows: </span>
                      {match.archery?.sets[match.archery.currentSetIndex]?.teamB.map((a, i) => (
                        <span key={i} style={{ display: "inline-flex", alignItems: "center", marginRight: "8px" }}>
                          <button
                            onClick={() => setSelectedArrow({ team: "teamB", index: i, value: a })}
                            className="btn-neon"
                            style={{ fontWeight: 800, color: "#fbbf24", minWidth: "28px", height: "28px", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0 8px" }}
                            disabled={updating}
                          >
                            {a === 10 ? "X" : a === 0 ? "M" : a}
                          </button>

                          {selectedArrow && selectedArrow.team === "teamB" && selectedArrow.index === i && (
                            <div style={{ display: "inline-flex", gap: "6px", marginLeft: "6px", alignItems: "center" }}>
                              <button className="btn-neon btn-neon-danger" style={{ padding: "6px" }} onClick={async () => {
                                await handleArcheryAction("removeArrowByValue", "teamB", a);
                                setSelectedArrow(null);
                              }} disabled={updating}>Remove</button>
                              <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", maxWidth: "220px" }}>
                                {[10,9,8,7,6,5,4,3,2,1,0].map(v => (
                                  <button key={v} className="btn-neon" style={{ padding: "6px", minWidth: "28px" }} onClick={async () => {
                                    await handleArcheryAction("removeArrowByValue", "teamB", a);
                                    await handleArcheryAction("addArrow", "teamB", v);
                                    setSelectedArrow(null);
                                  }} disabled={updating}>{v === 10 ? "X" : v === 0 ? "M" : v}</button>
                                ))}
                              </div>
                            </div>
                          )}
                        </span>
                      ))}
                      {match.archery?.sets[match.archery.currentSetIndex]?.teamB.length > 0 && (
                        <span style={{ fontSize: "0.75rem", opacity: 0.6, marginLeft: "4px" }}>
                          = {match.archery.sets[match.archery.currentSetIndex].teamB.reduce((a, b) => a + b, 0)} pts
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Past Sets Summary */}
                {match.archery?.sets.length > 0 && (
                  <div style={{ marginTop: "1rem", padding: "10px", background: "rgba(0,0,0,0.2)", borderRadius: "8px" }}>
                    <span style={{ fontSize: "0.75rem", opacity: 0.6, display: "block", marginBottom: "6px" }}>Set Points Tally:</span>
                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      {match.archery.sets.map((s, idx) => (
                        <div key={idx} style={{ fontSize: "0.8rem", opacity: idx === match.archery.currentSetIndex ? 1 : 0.55, fontWeight: idx === match.archery.currentSetIndex ? 800 : 500 }}>
                          S{idx + 1}: <span style={{ color: "#60a5fa" }}>{s.teamASetPoints}</span> – <span style={{ color: "#f87171" }}>{s.teamBSetPoints}</span>
                          {s.winner === "teamA" && " 🏆A"}{s.winner === "teamB" && " 🏆B"}{s.winner === "draw" && " 🤝"}
                        </div>
                      ))}
                      <div style={{ marginLeft: "auto", fontWeight: 800, color: "#fbbf24" }}>
                        Total: {match.teamA.score} – {match.teamB.score}
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
                  <button 
                    className="btn-neon btn-neon-success"
                    style={{ width: "100%", padding: "12px" }}
                    onClick={() => handleArcheryAction("nextSet")}
                    disabled={updating}
                  >
                    ⏭️ End This Set — Move to Next
                  </button>
                </div>
              </div>
            )}
            <div className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.0625rem", fontWeight: 700 }}>⏱️ Main Match Timer</h3>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                   <span style={{ fontSize: "0.75rem", opacity: 0.6 }}>Current: {match.timer?.remainingSeconds || 0}s</span>
                   {match.timer?.isRunning && <span className="live-badge" style={{ animation: "live-pulse 1.5s ease-in-out infinite" }}>RUNNING</span>}
                </div>
              </div>
              
              <div style={{ display: "flex", gap: "1rem", alignItems: "flex-end" }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Set Minutes</label>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input 
                      type="number" 
                      className="input-dark" 
                      placeholder="Minutes" 
                      value={timerMinutes}
                      onChange={(e) => setTimerMinutes(e.target.value)}
                    />
                    <button 
                      className="btn-neon btn-neon-secondary"
                      onClick={() => handleTimerAction("set", timerMinutes)}
                    >
                      Set Timer
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {!match.timer?.isRunning ? (
                    <button 
                      className="btn-neon btn-neon-primary"
                      onClick={() => handleTimerAction("start")}
                    >
                      Play
                    </button>
                  ) : (
                    <button 
                      className="btn-neon btn-neon-danger"
                      onClick={() => handleTimerAction("pause")}
                    >
                      Pause
                    </button>
                  )}
                  <button 
                    className="btn-neon btn-neon-secondary"
                    onClick={() => handleTimerAction("reset")}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Extra Counter (Secondary Timer) */}
            <div className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.0625rem", fontWeight: 700 }}>⚡ Extra Counter</h3>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                   <span style={{ fontSize: "0.75rem", opacity: 0.6 }}>Current: {match.extraTimer?.remainingSeconds || 0}s</span>
                   {match.extraTimer?.isRunning && <span className="live-badge" style={{ background: "var(--color-accent-primary)", animation: "live-pulse 1.5s ease-in-out infinite" }}>RUNNING</span>}
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", alignItems: "flex-end" }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Run Counter</label>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input 
                      type="number" 
                      className="input-dark" 
                      placeholder="e.g. 5" 
                      value={extraValue}
                      onChange={(e) => setExtraValue(e.target.value)}
                    />
                    <select 
                      className="input-dark" 
                      style={{ width: "auto" }}
                      value={extraType}
                      onChange={(e) => setExtraType(e.target.value)}
                    >
                      <option value="minutes">Min</option>
                      <option value="seconds">Sec</option>
                    </select>
                    <button 
                      className="btn-neon btn-neon-primary"
                      style={{ flex: 1 }}
                      onClick={async () => {
                        if (!extraValue) return;
                        await handleExtraTimerAction("set", extraValue, extraType);
                        handleExtraTimerAction("start");
                      }}
                    >
                      🚀 Start Counter
                    </button>
                    {match.extraTimer?.isRunning && (
                       <button 
                        className="btn-neon btn-neon-danger"
                        onClick={() => handleExtraTimerAction("pause")}
                      >
                        Pause
                      </button>
                    )}
                    <button 
                      className="btn-neon btn-neon-secondary"
                      onClick={() => {
                        setExtraValue("");
                        handleExtraTimerAction("stop");
                      }}
                    >
                      ✖️ Clear
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Ad Trigger Section */}
            <div className="glass-card" style={{ padding: "1.5rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                }}
              >
                <h3 style={{ fontSize: "1.0625rem", fontWeight: 700 }}>
                  🎬 Ad & Animation Controls
                </h3>
                {match.mode === "animation" && (
                  <button className="btn-neon btn-neon-secondary" onClick={returnToLive}>
                    <RotateCcw size={14} /> Return to Live
                  </button>
                )}
              </div>

              {!showAdPanel ? (
                <button
                  className="btn-neon btn-neon-primary"
                  onClick={() => setShowAdPanel(true)}
                  style={{ width: "100%" }}
                >
                  <PlayCircle size={18} /> Trigger Ad Break
                </button>
              ) : (
                <form onSubmit={triggerAd}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ad-name">Ad Name</label>
                    <input
                      id="ad-name"
                      className="input-dark"
                      type="text"
                      placeholder="Sponsor Ad"
                      value={adForm.name}
                      onChange={(e) => setAdForm({ ...adForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ad-type">Media Type</label>
                    <select
                      id="ad-type"
                      className="input-dark"
                      value={adForm.type}
                      onChange={(e) => setAdForm({ ...adForm, type: e.target.value })}
                    >
                      <option value="video">🎬 Video</option>
                      <option value="image">🖼️ Image</option>
                      <option value="gif">✨ GIF</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ad-url">Cloudinary URL</label>
                    <input
                      id="ad-url"
                      className="input-dark"
                      type="url"
                      placeholder="https://res.cloudinary.com/.../ad.mp4"
                      value={adForm.url}
                      onChange={(e) => setAdForm({ ...adForm, url: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ad-duration">
                      Duration (ms) — for images/GIFs
                    </label>
                    <input
                      id="ad-duration"
                      className="input-dark"
                      type="number"
                      value={adForm.duration}
                      onChange={(e) => setAdForm({ ...adForm, duration: e.target.value })}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      type="button"
                      className="btn-neon btn-neon-secondary"
                      onClick={() => setShowAdPanel(false)}
                      style={{ flex: 1 }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-neon btn-neon-primary"
                      disabled={triggeringAd}
                      style={{ flex: 1, opacity: triggeringAd ? 0.7 : 1 }}
                    >
                      {triggeringAd ? "Playing..." : "▶ Play Ad"}
                    </button>
                  </div>
                </form>
              )}
            </div>
            </>
            )}

            {activeTab === "teamA" && (
                <TeamManagerModule 
                  matchId={matchId} 
                  teamId="teamA" 
                  teamData={match.teamA} 
                  onUpdate={fetchMatch} 
                />
            )}

            {activeTab === "teamB" && (
                <TeamManagerModule 
                  matchId={matchId} 
                  teamId="teamB" 
                  teamData={match.teamB} 
                  onUpdate={fetchMatch} 
                />
            )}

          </div>

          {/* Right: Info Panel */}
          <div>
            {/* OBS Overlay Link */}
            <div className="glass-card" style={{ padding: "1.25rem", marginBottom: "1rem" }}>
              <h4
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  marginBottom: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <Monitor size={16} /> OBS Overlay URL
              </h4>

              {/* Ratio Selection */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.4rem", marginBottom: "0.75rem" }}>
                {[
                  { label: "16:9", val: "1920x1080" },
                  { label: "9:16", val: "1080x1920" },
                  { label: "1:1", val: "1080x1080" },
                  { label: "4:3", val: "1440x1080" },
                  { label: "21:9", val: "2560x1080" },
                ].map(r => (
                  <button 
                    key={r.label}
                    onClick={() => {
                      setSelectedRatio(r.val);
                      setIsCustomRatio(false);
                    }}
                    style={{
                      padding: "0.4rem",
                      fontSize: "0.65rem",
                      borderRadius: "0.4rem",
                      background: (!isCustomRatio && selectedRatio === r.val) ? "var(--color-accent-primary)" : "rgba(255,255,255,0.05)",
                      border: "1px solid " + ((!isCustomRatio && selectedRatio === r.val) ? "var(--color-accent-primary)" : "rgba(255,255,255,0.1)"),
                      color: (!isCustomRatio && selectedRatio === r.val) ? "white" : "var(--color-text-muted)",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    {r.label}
                  </button>
                ))}
                <button 
                  onClick={() => setIsCustomRatio(true)}
                  style={{
                    padding: "0.4rem",
                    fontSize: "0.65rem",
                    borderRadius: "0.4rem",
                    background: isCustomRatio ? "var(--color-accent-primary)" : "rgba(255,255,255,0.05)",
                    border: "1px solid " + (isCustomRatio ? "var(--color-accent-primary)" : "rgba(255,255,255,0.1)"),
                    color: isCustomRatio ? "white" : "var(--color-text-muted)",
                    cursor: "pointer",
                    fontWeight: 600
                  }}
                >
                  Custom
                </button>
              </div>

              {isCustomRatio && (
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: "0.6rem", display: "block", marginBottom: "2px", opacity: 0.6 }}>Width</label>
                    <input 
                      type="number" 
                      className="input-dark" 
                      style={{ padding: "0.3rem 0.5rem", fontSize: "0.75rem" }} 
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: "0.6rem", display: "block", marginBottom: "2px", opacity: 0.6 }}>Height</label>
                    <input 
                      type="number" 
                      className="input-dark" 
                      style={{ padding: "0.3rem 0.5rem", fontSize: "0.75rem" }} 
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div
                style={{
                  background: "var(--color-bg-input)",
                  borderRadius: "0.625rem",
                  padding: "0.625rem 0.75rem",
                  fontSize: "0.75rem",
                  color: "var(--color-text-accent)",
                  wordBreak: "break-all",
                  marginBottom: "0.75rem",
                  border: "1px solid var(--color-border-subtle)",
                }}
              >
                {typeof window !== "undefined"
                  ? `${window.location.origin}/overlay/${matchId}?ratio=${isCustomRatio ? `${customWidth}x${customHeight}` : selectedRatio}`
                  : `/overlay/${matchId}?ratio=${isCustomRatio ? `${customWidth}x${customHeight}` : selectedRatio}`}
              </div>
              <button
                className="btn-neon btn-neon-secondary"
                style={{ width: "100%", fontSize: "0.8125rem" }}
                onClick={copyOverlayUrl}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy URL"}
              </button>
            </div>

            {/* Match Info */}
            <div className="glass-card" style={{ padding: "1.25rem", marginBottom: "1rem" }}>
              <h4 style={{ fontSize: "0.875rem", fontWeight: 700, marginBottom: "0.75rem" }}>
                Match Info
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {[
                  ["Sport", match.sportType || "general"],
                  ["Mode", match.mode],
                  ["Version", match.version],
                  ["Match ID", matchId.slice(-8)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.8125rem",
                    }}
                  >
                    <span style={{ color: "var(--color-text-muted)" }}>{label}</span>
                    <span style={{ fontWeight: 600 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Ad Info */}
            {match.mode === "animation" && match.activeAd && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{
                  padding: "1.25rem",
                  borderColor: "var(--color-border-accent)",
                }}
              >
                <h4 style={{ fontSize: "0.875rem", fontWeight: 700, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  {match.activeAd.mediaType === "video" ? <Film size={16} /> : <ImageIcon size={16} />}
                  Now Playing
                </h4>
                <p style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)" }}>
                  {match.activeAd.name}
                </p>
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)",
                    marginTop: "0.25rem",
                    wordBreak: "break-all",
                  }}
                >
                  {match.activeAd.url}
                </p>
              </motion.div>
            )}

            {/* Quick OBS Guide */}
            <div className="glass-card" style={{ padding: "1.25rem", marginTop: "1rem" }}>
              <h4 style={{ fontSize: "0.875rem", fontWeight: 700, marginBottom: "0.75rem" }}>
                📺 OBS Setup Guide
              </h4>
              <ol style={{ fontSize: "0.8125rem", color: "var(--color-text-secondary)", paddingLeft: "1.25rem", lineHeight: 1.8 }}>
                <li>Open OBS Studio</li>
                <li>Add a Browser Source</li>
                <li>Paste the overlay URL above</li>
                <li>Set resolution to 1920×1080</li>
                <li>Enable &ldquo;Shutdown source when not visible&rdquo;</li>
              </ol>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
