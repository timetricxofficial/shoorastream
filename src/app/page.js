"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap,
  Monitor,
  PlayCircle,
  BarChart3,
  ArrowRight,
  Radio,
  Layers,
  Shield,
} from "lucide-react";

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState(null);

  const features = [
    {
      icon: <Radio size={24} />,
      title: "Real-Time Scoring",
      desc: "Update scores instantly with version-based polling. Changes reflect in OBS within 2 seconds.",
    },
    {
      icon: <Monitor size={24} />,
      title: "OBS Overlay",
      desc: "Beautiful transparent scoreboards that integrate directly into your stream via Browser Source.",
    },
    {
      icon: <PlayCircle size={24} />,
      title: "Ad & Animation System",
      desc: "Trigger sponsor ads, event animations, and media breaks powered by Cloudinary CDN.",
    },
    {
      icon: <BarChart3 size={24} />,
      title: "Multi-Match Management",
      desc: "Create and manage multiple matches. Each gets its own unique overlay URL.",
    },
    {
      icon: <Layers size={24} />,
      title: "SaaS Architecture",
      desc: "Multi-user platform with secure authentication. Each user manages their own matches.",
    },
    {
      icon: <Shield size={24} />,
      title: "Free & Lightweight",
      desc: "No WebSocket servers, no Pusher. Uses smart version polling to keep infrastructure costs at zero.",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-bg-deepest)",
        overflow: "hidden",
      }}
    >
      {/* Ambient glows */}
      <div
        style={{
          position: "fixed",
          top: "-20%",
          left: "-10%",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(99,102,241,0.08), transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: "-15%",
          right: "-5%",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(139,92,246,0.06), transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Navbar */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 2.5rem",
          backdropFilter: "blur(12px)",
          background: "rgba(6,6,10,0.7)",
          borderBottom: "1px solid var(--color-border-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "0.75rem",
              background:
                "linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Zap size={18} color="#fff" />
          </div>
          <span
            style={{
              fontSize: "1.35rem",
              fontWeight: 800,
              background:
                "linear-gradient(90deg, var(--color-text-primary), var(--color-text-accent))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            ShooraStream
          </span>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link href="/login">
            <button className="btn-neon btn-neon-secondary">Log in</button>
          </Link>
          <Link href="/signup">
            <button className="btn-neon btn-neon-primary">
              Get Started <ArrowRight size={16} />
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "6rem 2rem 4rem",
          textAlign: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.375rem 1rem",
              borderRadius: "999px",
              background: "var(--color-accent-soft)",
              color: "var(--color-accent-primary)",
              fontSize: "0.8125rem",
              fontWeight: 600,
              marginBottom: "1.5rem",
              border: "1px solid var(--color-border-accent)",
            }}
          >
            <Zap size={14} /> Live Scoring Platform for Streamers
          </div>
          <h1
            style={{
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              fontWeight: 900,
              lineHeight: 1.1,
              marginBottom: "1.5rem",
            }}
          >
            Real-Time Scores.{" "}
            <span className="text-gradient">Stunning Overlays.</span>
            <br />
            Zero Complexity.
          </h1>
          <p
            style={{
              fontSize: "1.1875rem",
              color: "var(--color-text-secondary)",
              maxWidth: "640px",
              margin: "0 auto 2.5rem",
              lineHeight: 1.6,
            }}
          >
            ShooraStream gives you a complete live scoring dashboard with OBS
            overlays, sponsor ad breaks, and near real-time updates — all
            completely free.
          </p>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link href="/signup">
              <button
                className="btn-neon btn-neon-primary"
                style={{ padding: "0.875rem 2rem", fontSize: "1rem" }}
              >
                Start Free <ArrowRight size={18} />
              </button>
            </Link>
            <Link href="/login">
              <button
                className="btn-neon btn-neon-secondary"
                style={{ padding: "0.875rem 2rem", fontSize: "1rem" }}
              >
                <Monitor size={18} /> See Demo
              </button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Demo Scoreboard Preview */}
      <section
        style={{
          maxWidth: "720px",
          margin: "0 auto 5rem",
          padding: "0 2rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          style={{
            background: "var(--color-bg-card)",
            borderRadius: "1.5rem",
            border: "1px solid var(--color-border-subtle)",
            padding: "2rem",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0",
              borderRadius: "1rem",
              overflow: "hidden",
              marginBottom: "1.5rem",
            }}
          >
            <div
              style={{
                padding: "1rem 2.5rem",
                background:
                  "linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary))",
                color: "#fff",
                fontWeight: 700,
                fontSize: "1.125rem",
                minWidth: "180px",
                textAlign: "center",
              }}
            >
              🏏 Team Alpha
            </div>
            <div
              style={{
                padding: "1rem 2rem",
                background: "rgba(0,0,0,0.8)",
                color: "#fff",
                fontWeight: 900,
                fontSize: "1.75rem",
                letterSpacing: "0.1em",
                minWidth: "120px",
                textAlign: "center",
              }}
            >
              12 — 8
            </div>
            <div
              style={{
                padding: "1rem 2.5rem",
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "1.125rem",
                minWidth: "180px",
                textAlign: "center",
              }}
            >
              Team Beta 🎮
            </div>
          </div>
          <div
            style={{
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.75rem",
            }}
          >
            <span className="live-badge">LIVE</span>
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--color-text-muted)",
              }}
            >
              Updates every 2 seconds via version polling
            </span>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 2rem 6rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        <h2
          style={{
            fontSize: "2rem",
            fontWeight: 800,
            textAlign: "center",
            marginBottom: "3rem",
          }}
        >
          Everything You Need to{" "}
          <span className="text-gradient">Go Live</span>
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * i }}
              className="glass-card"
              style={{ padding: "1.75rem", cursor: "default" }}
              onMouseEnter={() => setHoveredFeature(i)}
              onMouseLeave={() => setHoveredFeature(null)}
            >
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "0.75rem",
                  background:
                    hoveredFeature === i
                      ? "linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary))"
                      : "var(--color-accent-soft)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color:
                    hoveredFeature === i
                      ? "#fff"
                      : "var(--color-accent-primary)",
                  marginBottom: "1rem",
                  transition: "all 0.3s ease",
                }}
              >
                {f.icon}
              </div>
              <h3
                style={{
                  fontSize: "1.0625rem",
                  fontWeight: 700,
                  marginBottom: "0.5rem",
                }}
              >
                {f.title}
              </h3>
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "var(--color-text-secondary)",
                  lineHeight: 1.6,
                }}
              >
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          padding: "2rem",
          borderTop: "1px solid var(--color-border-subtle)",
          color: "var(--color-text-muted)",
          fontSize: "0.8125rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        © {new Date().getFullYear()} ShooraStream. Built for streamers, by
        streamers.
      </footer>
    </div>
  );
}
