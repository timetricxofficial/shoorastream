"use client";

import { useState } from "react";
import { Plus, Trash2, Upload, UserX, UserPlus, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function TeamManagerModule({ matchId, teamId, teamData, onUpdate }) {
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingPlayerPhoto, setUploadingPlayerPhoto] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [localPlayers, setLocalPlayers] = useState(teamData.players || []);
  const [dirtyPlayerIds, setDirtyPlayerIds] = useState(new Set());

  // Update local state when teamData changes (prop update)
  useState(() => {
    setLocalPlayers(teamData.players || []);
  }, [teamData.players]);

  // Upload an image to Cloudinary via our internal API
  const uploadToCloudinary = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        try {
          const res = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ file: reader.result, folder: "shoorastream_teams" }),
          });
          const data = await res.json();
          if (res.ok) resolve(data.url);
          else reject(data.error);
        } catch (err) {
          reject(err);
        }
      };
    });
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadToCloudinary(file);
      await saveTeamData({ logoUrl: url });
      toast.success("Logo updated!");
    } catch (err) {
      toast.error("Logo upload failed.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const addPlayer = async () => {
    const newPlayer = { id: Date.now().toString(), name: "New Player", photoUrl: "", stats: "" };
    const newPlayers = [...(teamData.players || []), newPlayer];
    await saveTeamData({ players: newPlayers });
  };

  const removePlayer = async (playerId) => {
    if (!confirm("Remove this player?")) return;
    const newPlayers = (teamData.players || []).filter(p => p.id !== playerId);
    await saveTeamData({ players: newPlayers });
  };

  const updatePlayerFieldLocal = (playerId, field, value) => {
    setLocalPlayers(prev => prev.map(p => 
      p.id === playerId ? { ...p, [field]: value } : p
    ));
    setDirtyPlayerIds(prev => new Set(prev).add(playerId));
  };

  const savePlayerDetails = async (playerId) => {
    const playerToSave = localPlayers.find(p => p.id === playerId);
    if (!playerToSave) return;
    
    const newPlayers = (teamData.players || []).map(p => 
      p.id === playerId ? playerToSave : p
    );
    
    await saveTeamData({ players: newPlayers });
    toast.success("Player details saved!");
    setDirtyPlayerIds(prev => {
      const next = new Set(prev);
      next.delete(playerId);
      return next;
    });
  };

  const handlePlayerPhotoUpload = async (e, playerId) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPlayerPhoto(playerId);
    try {
      const url = await uploadToCloudinary(file);
      setLocalPlayers(prev => prev.map(p => 
        p.id === playerId ? { ...p, photoUrl: url } : p
      ));
      setDirtyPlayerIds(prev => new Set(prev).add(playerId));
      toast.success("Photo uploaded! Don't forget to save.");
    } catch (err) {
      toast.error("Photo upload failed.");
    } finally {
      setUploadingPlayerPhoto(null);
    }
  };

  const saveTeamData = async (payload) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/matches/${matchId}/updateTeam`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, ...payload }),
      });
      if (res.ok) {
        onUpdate();
      } else {
        toast.error("Failed to update team");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const triggerPlayerProfile = async (playerId) => {
    // This will hit the next API we build to trigger a player profile OBS flash
    try {
      await fetch(`/api/matches/${matchId}/triggerAd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ triggerProfile: true, playerId, teamId })
      });
      toast.success("Triggering player profile on OBS!");
      onUpdate();
    } catch (err) {
      toast.error("Failed to trigger profile.");
    }
  };

  return (
    <div className="glass-card" style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", borderBottom: "1px solid var(--color-border-subtle)", paddingBottom: "1rem" }}>
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>{teamData.name} Roster</h2>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>Manage logos and premium player profiles</p>
        </div>
        <div style={{ position: "relative" }}>
          {teamData.logoUrl ? (
             <img src={teamData.logoUrl} alt="Logo" style={{ width: "64px", height: "64px", objectFit: "contain", borderRadius: "8px", border: "2px solid var(--color-border-accent)" }} />
          ) : (
             <div style={{ width: "64px", height: "64px", borderRadius: "8px", background: "var(--color-bg-input)", display: "flex", alignItems: "center", justifyContent: "center" }}><ImageIcon size={24} color="var(--color-text-muted)" /></div>
          )}
          <label style={{ position: "absolute", bottom: -10, right: -10, background: "var(--color-brand)", padding: "0.4rem", borderRadius: "50%", cursor: "pointer", boxShadow: "0 4px 10px rgba(0,0,0,0.5)" }}>
            {uploadingLogo ? <Upload size={14} className="animate-spin" /> : <Upload size={14} />}
            <input type="file" hidden accept="image/*" onChange={handleLogoChange} disabled={uploadingLogo} />
          </label>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>Players ({teamData.players?.length || 0})</h3>
        <button className="btn-neon btn-neon-secondary" onClick={addPlayer} style={{ padding: "0.4rem 0.75rem", fontSize: "0.8rem" }}>
          <UserPlus size={14} /> Add Player
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {teamData.players?.map((player) => (
          <div key={player.id} style={{ display: "flex", gap: "1rem", background: "var(--color-bg-deepest)", padding: "1rem", borderRadius: "0.5rem", alignItems: "flex-start", border: "1px solid var(--color-border-subtle)" }}>
            
            <div style={{ position: "relative", flexShrink: 0 }}>
              {player.photoUrl ? (
                <img src={player.photoUrl} alt={player.name} style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }} />
              ) : (
                <div style={{ width: "48px", height: "48px", borderRadius: "8px", background: "var(--color-bg-input)", display: "flex", alignItems: "center", justifyContent: "center" }}><UserX size={20} color="var(--color-text-muted)" /></div>
              )}
              <label style={{ position: "absolute", bottom: -6, right: -6, background: "var(--color-bg-card)", border: "1px solid var(--color-border-accent)", padding: "0.2rem", borderRadius: "50%", cursor: "pointer" }}>
                {uploadingPlayerPhoto === player.id ? <Upload size={12} className="animate-spin" /> : <Upload size={12} />}
                <input type="file" hidden accept="image/*" onChange={(e) => handlePlayerPhotoUpload(e, player.id)} />
              </label>
            </div>

            <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              <input 
                className="input-dark" 
                value={localPlayers.find(p => p.id === player.id)?.name || ""} 
                onChange={(e) => updatePlayerFieldLocal(player.id, "name", e.target.value)} 
                placeholder="Player Name" 
                style={{ padding: "0.4rem 0.6rem", fontSize: "0.85rem" }} 
              />
              <input 
                className="input-dark" 
                value={localPlayers.find(p => p.id === player.id)?.stats || ""} 
                onChange={(e) => updatePlayerFieldLocal(player.id, "stats", e.target.value)} 
                placeholder="Stats (e.g. 10 Goals)" 
                style={{ padding: "0.4rem 0.6rem", fontSize: "0.85rem" }} 
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "center" }}>
              {dirtyPlayerIds.has(player.id) ? (
                <button 
                  className="btn-neon btn-neon-success" 
                  onClick={() => savePlayerDetails(player.id)} 
                  style={{ padding: "0.4rem 0.6rem", fontSize: "0.75rem", whiteSpace: "nowrap" }}
                >
                  💾 Save Details
                </button>
              ) : (
                <button 
                  className="btn-neon btn-neon-primary" 
                  onClick={() => triggerPlayerProfile(player.id)} 
                  style={{ padding: "0.4rem 0.6rem", fontSize: "0.75rem", whiteSpace: "nowrap" }}
                >
                  📺 Show Live
                </button>
              )}
              <button className="btn-neon btn-neon-danger" onClick={() => removePlayer(player.id)} style={{ padding: "0.4rem 0.6rem" }}>
                <Trash2 size={12} />
              </button>
            </div>

          </div>
        ))}

        {(!teamData.players || teamData.players.length === 0) && (
          <p style={{ textAlign: "center", color: "var(--color-text-muted)", fontSize: "0.85rem", padding: "1rem" }}>No players added yet.</p>
        )}
      </div>
    </div>
  );
}
