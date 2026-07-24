"use client";

import { useState, useEffect, useRef, use, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Monitor } from "lucide-react";
import toast from "react-hot-toast";

export default function CanvasPage({ params }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CanvasContent params={params} />
    </Suspense>
  );
}

function CanvasContent({ params }) {
  const { matchId } = use(params);
  const searchParams = useSearchParams();
  const ratioParam = searchParams.get("ratio") || "1920x1080";
  const [ow, oh] = ratioParam.split("x").map(Number);
  const router = useRouter();
  const [match, setMatch] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [scale, setScale] = useState(1);
  const canvasRef = useRef(null);
  const positionRef = useRef({ x: 50, y: 10, scale: 1 });

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        const res = await fetch(`/api/matches/${matchId}/data`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        setMatch(data.match);
        if (data.match.overlayPosition) {
          positionRef.current = data.match.overlayPosition;
          setScale(data.match.overlayPosition.scale || 1);
        }
      } catch (err) {
        console.error("Fetch match error:", err);
      }
    };
    fetchMatch();
  }, [matchId]);

  const handleCanvasPointerEvent = (e) => {
    if (!canvasRef.current || (!isDragging && e.type !== "pointerdown")) return;
    const rect = canvasRef.current.getBoundingClientRect();
    
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Snapping configuration (2.5% threshold)
    const SNAP_THRESHOLD = 2.5;
    const snapX = [50]; // Center
    const snapY = [10, 50, 90]; // Top, Center, Bottom

    for (let sx of snapX) {
      if (Math.abs(x - sx) < SNAP_THRESHOLD) x = sx;
    }
    for (let sy of snapY) {
      if (Math.abs(y - sy) < SNAP_THRESHOLD) y = sy;
    }
    
    x = Math.max(0, Math.min(100, x));
    y = Math.max(0, Math.min(100, y));

    positionRef.current = { x, y, scale };

    setMatch((prev) => ({
      ...prev,
      overlayPosition: { x, y, scale }
    }));
  };

  const saveFinalPosition = async () => {
    setIsDragging(false);
    try {
      await fetch(`/api/matches/${matchId}/updatePosition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(positionRef.current),
      });
      toast.success("Overlay position successfully updated in OBS!");
    } catch (err) {
      console.error("Position save error:", err);
      toast.error("Error updating position!");
    }
  };

  if (!match) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", background: "var(--color-bg-deepest)" }}>
        <div className="skeleton" style={{ width: "300px", height: "200px" }} />
      </div>
    );
  }

  // Find if currently snapped based on state
  const isSnappedX = match?.overlayPosition?.x === 50;
  const isSnappedY = [10, 50, 90].includes(match?.overlayPosition?.y);

  // Helper variables for Archery math calculation
  const archerySet = match?.archery?.sets?.[match.archery.currentSetIndex] || { teamA: [], teamB: [], teamASetPoints: 0, teamBSetPoints: 0 };
  const teamATotalArrowScore = (archerySet.teamA || []).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
  const teamBTotalArrowScore = (archerySet.teamB || []).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);

  return (
    <div style={{ padding: "2rem", minHeight: "100vh", background: "var(--color-bg-deepest)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <Link href={`/match/${matchId}`}>
          <button className="btn-neon btn-neon-secondary" style={{ padding: "0.5rem 0.75rem" }}>
            <ArrowLeft size={18} />
          </button>
        </Link>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Overlay Canvas</h1>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
            Click and drag to position the scoreboard. The overlay snaps to the center and standard margins.
          </p>
        </div>
      </div>

      <div
        style={{
          width: "100%",
          maxWidth: "1280px",
          margin: "0 auto",
          background: "var(--color-bg-card)",
          padding: "2rem",
          borderRadius: "1rem",
          border: "1px solid var(--color-border-subtle)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
        }}
      >
        <div
          ref={canvasRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsDragging(true);
            handleCanvasPointerEvent(e);
          }}
          onPointerMove={handleCanvasPointerEvent}
          onPointerUp={(e) => {
            e.currentTarget.releasePointerCapture(e.pointerId);
            setIsDragging(false);
          }}
          style={{
            width: oh > ow ? "auto" : "100%",
            height: oh > ow ? "600px" : "auto",
            aspectRatio: `${ow}/${oh}`,
            background: "#080808",
            borderRadius: "0.5rem",
            border: `2px dashed ${isDragging ? "var(--color-brand)" : "var(--color-border-accent)"}`,
            position: "relative",
            cursor: isDragging ? "grabbing" : "grab",
            overflow: "hidden",
            touchAction: "none",
            margin: "0 auto"
          }}
        >
          {/* Grid Lines */}
          <div style={{ position: "absolute", left: 0, right: 0, top: "10%", borderTop: `1px dashed ${match?.overlayPosition?.y === 10 ? '#ef4444' : 'rgba(255,255,255,0.1)'}`, transition: "border-color 0.2s" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: "90%", borderTop: `1px dashed ${match?.overlayPosition?.y === 90 ? '#ef4444' : 'rgba(255,255,255,0.1)'}`, transition: "border-color 0.2s" }} />
          
          {/* Center Crosshairs */}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", borderLeft: `1px ${isSnappedX ? 'solid' : 'dashed'} ${isSnappedX ? '#10b981' : 'rgba(255,255,255,0.15)'}`, transition: "all 0.2s" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", borderTop: `1px ${isSnappedY && match?.overlayPosition?.y === 50 ? 'solid' : 'dashed'} ${isSnappedY && match?.overlayPosition?.y === 50 ? '#10b981' : 'rgba(255,255,255,0.15)'}`, transition: "all 0.2s" }} />

          {/* NEW GRAPHIC DESIGN SCOREBOARD */}
          <div
            style={{
              position: "absolute",
              left: `${match.overlayPosition?.x ?? 50}%`,
              top: `${match.overlayPosition?.y ?? (oh > ow ? 5 : 10)}%`,
              transform: `translate(-50%, -50%) scale(${(oh >= ow ? 1.5 : 1) * scale})`,
              display: "flex",
              flexDirection: "column",
              pointerEvents: "none",
              transition: isDragging ? "none" : "left 0.1s, top 0.1s",
              transformOrigin: "center center",
              fontFamily: "Arial, sans-serif",
              minWidth: "520px"
            }}
          >
            {/* Top Bar Labels: Set Info & Set Pts Header */}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "0 0.5rem", marginBottom: "3px", fontSize: "0.8rem", fontWeight: "bold", color: "#ffffff", textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}>
              <span>Set {match?.archery ? match.archery.currentSetIndex + 1 : 1}</span>
              <span>Set pts</span>
            </div>

            {/* Main Scoreboard Box */}
            <div style={{ background: "rgba(10, 37, 64, 0.85)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "4px", boxShadow: "0 4px 16px rgba(0,0,0,0.6)", overflow: "hidden" }}>
              
              {/* Team A Row */}
              <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.15)", height: "36px" }}>
                {/* Flag + Team Name */}
                <div style={{ display: "flex", alignItems: "center", width: "160px", gap: "8px", paddingLeft: "8px" }}>
                  {match.teamA.flag ? (
                    <img src={match.teamA.flag} alt="" style={{ width: "24px", height: "16px", objectFit: "cover", borderRadius: "2px" }} />
                  ) : (
                    <div style={{ width: "24px", height: "16px", background: "#3b82f6", borderRadius: "2px" }} />
                  )}
                  <span style={{ color: "#ffffff", fontWeight: "bold", fontSize: "0.95rem", letterSpacing: "0.5px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {match.teamA.name?.toUpperCase()}
                  </span>
                </div>

                {/* Arrow Scores Grid (6 Shots) */}
                <div style={{ display: "flex", flex: 1, justifyContent: "space-evenly" }}>
                  {Array.from({ length: 6 }).map((_, i) => {
                    const score = archerySet.teamA?.[i];
                    return (
                      <span key={`a-shot-${i}`} style={{ width: "28px", textAlign: "center", color: "#ffffff", fontWeight: "bold", fontSize: "0.95rem" }}>
                        {score === 0 ? "M" : score !== undefined ? score : ""}
                      </span>
                    );
                  })}
                </div>

                {/* Arrow Total Score */}
                <div style={{ width: "45px", textAlign: "center", color: "#ffffff", fontWeight: "bold", fontSize: "1rem", borderLeft: "1px solid rgba(255, 255, 255, 0.15)" }}>
                  {teamATotalArrowScore}
                </div>

                {/* Set Points */}
                <div style={{ width: "40px", textAlign: "center", color: "#ffffff", fontWeight: "bold", fontSize: "1.05rem", background: "rgba(255, 255, 255, 0.08)", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {archerySet.teamASetPoints ?? 0}
                </div>
              </div>

              {/* Team B Row */}
              <div style={{ display: "flex", alignItems: "center", height: "36px" }}>
                {/* Flag + Team Name */}
                <div style={{ display: "flex", alignItems: "center", width: "160px", gap: "8px", paddingLeft: "8px" }}>
                  {match.teamB.flag ? (
                    <img src={match.teamB.flag} alt="" style={{ width: "24px", height: "16px", objectFit: "cover", borderRadius: "2px" }} />
                  ) : (
                    <div style={{ width: "24px", height: "16px", background: "#ef4444", borderRadius: "2px" }} />
                  )}
                  <span style={{ color: "#ffffff", fontWeight: "bold", fontSize: "0.95rem", letterSpacing: "0.5px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {match.teamB.name?.toUpperCase()}
                  </span>
                </div>

                {/* Arrow Scores Grid (6 Shots) */}
                <div style={{ display: "flex", flex: 1, justifyContent: "space-evenly" }}>
                  {Array.from({ length: 6 }).map((_, i) => {
                    const score = archerySet.teamB?.[i];
                    return (
                      <span key={`b-shot-${i}`} style={{ width: "28px", textAlign: "center", color: "#ffffff", fontWeight: "bold", fontSize: "0.95rem" }}>
                        {score === 0 ? "M" : score !== undefined ? score : ""}
                      </span>
                    );
                  })}
                </div>

                {/* Arrow Total Score */}
                <div style={{ width: "45px", textAlign: "center", color: "#ffffff", fontWeight: "bold", fontSize: "1rem", borderLeft: "1px solid rgba(255, 255, 255, 0.15)" }}>
                  {teamBTotalArrowScore}
                </div>

                {/* Set Points */}
                <div style={{ width: "40px", textAlign: "center", color: "#ffffff", fontWeight: "bold", fontSize: "1.05rem", background: "rgba(255, 255, 255, 0.08)", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {archerySet.teamBSetPoints ?? 0}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Update Button Area */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-secondary)" }}>
              Overlay Scale: {scale.toFixed(1)}x
            </label>
            <input 
              type="range" 
              min="0.5" 
              max="2.0" 
              step="0.1" 
              value={scale} 
              onChange={(e) => {
                const newScale = parseFloat(e.target.value);
                setScale(newScale);
                positionRef.current.scale = newScale;
                setMatch(prev => ({
                  ...prev,
                  overlayPosition: { ...prev.overlayPosition, scale: newScale }
                }));
              }}
              style={{ width: "150px", cursor: "pointer" }}
            />
          </div>
          <button 
            className="btn-neon btn-neon-primary" 
            style={{ padding: "0.875rem 2.5rem", fontSize: "1rem" }}
            onClick={saveFinalPosition}
          >
            Update Live Overlay
          </button>
        </div>
      </div>
    </div>
  );
}