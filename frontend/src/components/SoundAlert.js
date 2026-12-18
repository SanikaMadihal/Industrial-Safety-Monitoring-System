import { useEffect, useRef, useState } from "react";

export default function SoundAlert({ hazard }) {
  const audioRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [prevHazard, setPrevHazard] = useState(false);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio("/alarm.mp3");
      audioRef.current.loop = true;
      audioRef.current.volume = 0.5;
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (hazard && !muted) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
      audio.currentTime = 0;
    }
    setPrevHazard(hazard);
  }, [hazard, muted]);

  if (!hazard) return null;

  return (
    <button
      onClick={() => setMuted(m => !m)}
      title={muted ? "Unmute alarm" : "Mute alarm"}
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: 1002,
        background: muted ? "var(--bg-card)" : "var(--danger)",
        border: `1px solid ${muted ? "var(--border)" : "var(--danger)"}`,
        color: "#fff",
        borderRadius: "50%",
        width: 48,
        height: 48,
        cursor: "pointer",
        fontSize: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: muted ? "none" : "0 0 20px rgba(255,59,59,0.5)",
        animation: muted ? "none" : "blink 1s infinite",
        transition: "all 0.2s",
      }}
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}