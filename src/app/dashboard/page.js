"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Home,
  Plus,
  Trash2,
  ExternalLink,
  Radio,
  Settings,
  LogOut,
  Gamepad2,
  Trophy,
  Clock,
  Copy,
  Check,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    sportType: "cricket",
    teamAName: "",
    teamBName: "",
  });
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const fetchMatches = async (cursor = null) => {
    try {
      const url = cursor ? `/api/matches?cursor=${cursor}` : "/api/matches";
      const res = await fetch(url);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (cursor) {
        setMatches((prev) => [...prev, ...(data.matches || [])]);
      } else {
        setMatches(data.matches || []);
      }
      setNextCursor(data.nextCursor);
    } catch (err) {
      console.error("Failed to fetch matches:", err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    fetchMatches(nextCursor);
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      if (res.ok) {
        setShowCreate(false);
        setCreateForm({ sportType: "cricket", teamAName: "", teamBName: "" });
        fetchMatches();
      }
    } catch (err) {
      console.error("Create failed:", err);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (matchId) => {
    if (!confirm("Delete this match? This cannot be undone.")) return;
    try {
      await fetch(`/api/matches/${matchId}`, { method: "DELETE" });
      fetchMatches();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleLogout = () => {
    document.cookie = "token=; path=/; max-age=0";
    router.push("/login");
  };

  const copyOverlayUrl = (matchId) => {
    const url = `${window.location.origin}/overlay/${matchId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(matchId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sportIcons = {
    archery: "🏹",
    cricket: "🏏",
    football: "⚽",
    basketball: "🏀",
    tennis: "🎾",
    volleyball: "🏐",
    badminton: "🏸",
    hockey: "🏑",
    rugby: "🏉",
    baseball: "⚾",
    table_tennis: "🏓",
    golf: "⛳",
    boxing: "🥊",
    martial_arts: "🥋",
    swimming: "🏊",
    athletics: "🏃",
    kabaddi: "🤼",
    cycling: "🚴",
    motorsport: "🏎️",
    gaming: "🎮",
    general: "🏆",
  };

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

        <p className="sidebar-section-title">Main</p>
        <Link href="/dashboard" className="sidebar-link active">
          <Home size={20} />
          <span>Dashboard</span>
        </Link>

        <p className="sidebar-section-title">Matches</p>
        {matches.map((m) => (
          <Link
            key={m._id}
            href={`/match/${m._id}`}
            className="sidebar-link"
          >
            <Gamepad2 size={18} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {m.teamA.name} vs {m.teamB.name}
            </span>
          </Link>
        ))}

        <div style={{ marginTop: "auto", paddingTop: "1rem" }}>
          <p className="sidebar-section-title">Account</p>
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
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>
              Dashboard
            </h1>
            <p
              style={{
                color: "var(--color-text-secondary)",
                fontSize: "0.9375rem",
                marginTop: "0.25rem",
              }}
            >
              Manage your live matches and overlays
            </p>
          </div>
          <button
            className="btn-neon btn-neon-primary"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={18} /> New Match
          </button>
        </div>

        {/* Stats Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          <div className="stat-card">
            <div className="stat-card-value">{matches.length}</div>
            <div className="stat-card-label">Total Matches</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value" style={{ color: "var(--color-live-red)" }}>
              {matches.filter((m) => m.mode === "live").length}
            </div>
            <div className="stat-card-label">Live Now</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value" style={{ color: "var(--color-success)" }}>
              {matches.filter((m) => m.mode === "animation").length}
            </div>
            <div className="stat-card-label">Playing Ads</div>
          </div>
        </div>

        {/* Create Match Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 200,
                backdropFilter: "blur(6px)",
              }}
              onClick={() => setShowCreate(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card"
                style={{
                  padding: "2rem",
                  width: "100%",
                  maxWidth: "480px",
                }}
              >
                <h2 style={{ fontSize: "1.375rem", fontWeight: 700, marginBottom: "1.5rem" }}>
                  Create New Match
                </h2>
                <form onSubmit={handleCreate}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="sport-type">Sport Type</label>
                    <select
                      id="sport-type"
                      className="input-dark"
                      value={createForm.sportType}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, sportType: e.target.value })
                      }
                    >
                      <option value="archery">🏹 Archery</option>
                      <option value="cricket">🏏 Cricket</option>
                      <option value="football">⚽ Football</option>
                      <option value="basketball">🏀 Basketball</option>
                      <option value="tennis">🎾 Tennis</option>
                      <option value="volleyball">🏐 Volleyball</option>
                      <option value="badminton">🏸 Badminton</option>
                      <option value="hockey">🏑 Hockey</option>
                      <option value="rugby">🏉 Rugby</option>
                      <option value="baseball">⚾ Baseball</option>
                      <option value="table_tennis">🏓 Table Tennis</option>
                      <option value="golf">⛳ Golf</option>
                      <option value="boxing">🥊 Boxing</option>
                      <option value="martial_arts">🥋 Martial Arts / MMA</option>
                      <option value="swimming">🏊 Swimming</option>
                      <option value="athletics">🏃 Athletics / Track</option>
                      <option value="kabaddi">🤼 Kabaddi / Wrestling</option>
                      <option value="cycling">🚴 Cycling</option>
                      <option value="motorsport">🏎️ Motorsport</option>
                      <option value="gaming">🎮 Gaming / Esports</option>
                      <option value="general">🏆 General / Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="team-a-name">Team A Name</label>
                    <input
                      id="team-a-name"
                      className="input-dark"
                      type="text"
                      placeholder="e.g. India"
                      value={createForm.teamAName}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, teamAName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="team-b-name">Team B Name</label>
                    <input
                      id="team-b-name"
                      className="input-dark"
                      type="text"
                      placeholder="e.g. Australia"
                      value={createForm.teamBName}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, teamBName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                    <button
                      type="button"
                      className="btn-neon btn-neon-secondary"
                      onClick={() => setShowCreate(false)}
                      style={{ flex: 1 }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-neon btn-neon-primary"
                      disabled={creating}
                      style={{ flex: 1, opacity: creating ? 0.7 : 1 }}
                    >
                      {creating ? "Creating..." : "Create Match"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Match List */}
        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "1rem" }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: "180px" }} />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card"
            style={{
              padding: "4rem 2rem",
              textAlign: "center",
            }}
          >
            <Trophy size={48} style={{ color: "var(--color-text-muted)", marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>
              No matches yet
            </h3>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "1.5rem" }}>
              Create your first match to get started with live scoring.
            </p>
            <button
              className="btn-neon btn-neon-primary"
              onClick={() => setShowCreate(true)}
            >
              <Plus size={18} /> Create First Match
            </button>
          </motion.div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "1rem",
            }}
          >
            {matches.map((match, i) => (
              <motion.div
                key={match._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card"
                style={{ padding: "1.5rem", position: "relative" }}
              >
                {/* Live badge */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "1.25rem" }}>
                      {sportIcons[match.sportType] || "🏆"}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
                      {match.sportType}
                    </span>
                  </div>
                  {match.mode === "live" ? (
                    <span className="live-badge">LIVE</span>
                  ) : (
                    <span
                      style={{
                        padding: "0.25rem 0.75rem",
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
                </div>

                {/* Teams & Scores */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                  <div style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.25rem", color: "var(--color-text-secondary)" }}>
                      {match.teamA.name}
                    </div>
                    <div className="score-display" style={{ fontSize: "2.5rem" }}>
                      {match.teamA.score}
                    </div>
                  </div>
                  <div style={{ fontSize: "1rem", color: "var(--color-text-muted)", fontWeight: 700, padding: "0 1rem" }}>
                    VS
                  </div>
                  <div style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.25rem", color: "var(--color-text-secondary)" }}>
                      {match.teamB.name}
                    </div>
                    <div className="score-display" style={{ fontSize: "2.5rem" }}>
                      {match.teamB.score}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <Link href={`/match/${match._id}`} style={{ flex: 1 }}>
                    <button className="btn-neon btn-neon-primary" style={{ width: "100%", fontSize: "0.8125rem", padding: "0.5rem 1rem" }}>
                      <Settings size={14} /> Control
                    </button>
                  </Link>
                  <button
                    className="btn-neon btn-neon-secondary"
                    style={{ fontSize: "0.8125rem", padding: "0.5rem 0.75rem" }}
                    onClick={() => copyOverlayUrl(match._id)}
                  >
                    {copiedId === match._id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === match._id ? "Copied!" : "OBS URL"}
                  </button>
                  <button
                    className="btn-neon btn-neon-danger"
                    style={{ fontSize: "0.8125rem", padding: "0.5rem 0.75rem" }}
                    onClick={() => handleDelete(match._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {nextCursor && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: "2rem" }}>
            <button
              className="btn-neon btn-neon-secondary"
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
